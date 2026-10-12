"use server";
import { and, desc, eq, gte } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { campaigns, emailMessages, type CampaignAudience } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { audienceContacts } from "@/lib/engine/campaigns";
import { sendTemplateToContact } from "@/lib/engine/mailer";
import { getSetting } from "@/lib/settings";
import { audit } from "@/lib/util/audit";
import { back, bool, int, opt, s } from "@/lib/util/form";

export async function createCampaignAction(fd: FormData) {
  const user = await requireUser(["MARKETING"]);
  const utm = s(fd, "utmCampaign", 80).toLowerCase().replace(/[^a-z0-9_]/g, "_");
  if (!/^in_[a-z0-9_]+_\d{4}q[1-4]$/.test(utm)) back("/correos/campanas/nueva", { error: "utm_campaign debe seguir la convención in_{tema}_{aaaa}q{n} (MKT-02 §4), por ejemplo in_boletin_2026q4." });
  const audience: CampaignAudience = {
    segments: fd.getAll("segments").map(String).filter(Boolean),
    lifecycles: fd.getAll("lifecycles").map(String).filter(Boolean),
    minScore: int(fd, "minScore") ?? 0,
    includeSoloRecursos: bool(fd, "includeSoloRecursos"),
  };
  const [c] = await db.insert(campaigns).values({ name: s(fd, "name", 120), subject: s(fd, "subject", 200), preheader: opt(fd, "preheader", 200), body: s(fd, "body", 20000), ctaLabel: opt(fd, "ctaLabel", 120), ctaUrl: opt(fd, "ctaUrl", 600), utmCampaign: utm, audience, createdBy: user.email }).returning();
  await audit("campaign.create", { userId: user.id, entityType: "campaign", entityId: c.id });
  redirect(`/correos/campanas/${c.id}?ok=${encodeURIComponent("Borrador creado. Revise la vista previa y la audiencia antes de enviar.")}`);
}

export async function sendCampaignAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING"]);
  const [c] = await db.select().from(campaigns).where(eq(campaigns.id, id));
  if (!c || c.status !== "BORRADOR") back(`/correos/campanas/${id}`, { error: "La campaña ya se envió." });
  if (s(fd, "confirm") !== "ENVIAR") back(`/correos/campanas/${id}`, { error: "Escriba ENVIAR para confirmar." });
  await db.update(campaigns).set({ status: "ENVIANDO" }).where(eq(campaigns.id, id));
  const general = await getSetting("general");
  const respectCap = bool(fd, "respectCap");
  const list = await audienceContacts(c.audience);
  const stats = { audiencia: list.length, enviados: 0, prueba: 0, omitidos_tope: 0, omitidos: 0, fallidos: 0 };
  const since = new Date(Date.now() - general.frequencyDays * 86_400_000);
  for (const contact of list) {
    if (respectCap) {
      const [recent] = await db.select({ id: emailMessages.id }).from(emailMessages).where(and(eq(emailMessages.contactId, contact.id), eq(emailMessages.transactional, false), gte(emailMessages.createdAt, since))).orderBy(desc(emailMessages.createdAt)).limit(1);
      if (recent) { stats.omitidos_tope++; continue; }
    }
    const r = await sendTemplateToContact(contact, "campana", {
      workflow: "CAMPAÑA",
      campaignId: id,
      allowSoloRecursos: c.audience.includeSoloRecursos,
      override: { subject: c.subject, preheader: c.preheader, body: c.body, ctaLabel: c.ctaLabel, ctaUrl: c.ctaUrl, utmCampaign: c.utmCampaign, utmContent: "email_campana" },
    });
    if (r.status === "SENT") stats.enviados++;
    else if (r.status === "OUTBOX") stats.prueba++;
    else if (r.status === "FAILED") stats.fallidos++;
    else stats.omitidos++;
  }
  await db.update(campaigns).set({ status: "ENVIADA", sentAt: new Date(), stats }).where(eq(campaigns.id, id));
  await audit("campaign.send", { userId: user.id, entityType: "campaign", entityId: id, detail: stats });
  back(`/correos/campanas/${id}`, { ok: `Campaña procesada: ${stats.enviados} enviados, ${stats.prueba} en modo prueba, ${stats.omitidos_tope} omitidos por el tope de frecuencia.` });
}
