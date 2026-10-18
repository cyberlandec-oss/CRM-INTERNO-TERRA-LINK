import { PLAN_SUMMARY, type PlanId } from "@/lib/diagnosis/plan";
import { and, asc, desc, eq, inArray, notInArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { accounts, activities, contacts, diagnoses, handoffs, opportunities, users, type Contact, type Handoff, type HandoffStatus } from "@/db/schema";
import { buildIcs } from "@/lib/email/transport";
import { COMPANY_TYPES, HANDOFF_TRIGGER_LABEL, MARKETS, TIER_LABEL, TRACEABILITY_STATUS, labelOf } from "@/lib/options";
import { getSetting } from "@/lib/settings";
import { addBusinessHours, fmtDate, fmtLongDate, fmtTime } from "@/lib/time/business";
import { recordEvent } from "./events";
import { sendInternal, sendTemplateToContact } from "./mailer";
import { notify } from "./notify";

export const OPEN_HANDOFF: HandoffStatus[] = ["SOLICITADA", "CONTACTADA", "AGENDADA", "REALIZADA", "NO_ASISTIO"];
export const DEMO_TRIGGERS = ["demo", "diagnostico_demo", "diagnostico_piloto", "whatsapp"];

export async function findOpenHandoff(contactId: string) {
  const [h] = await db.select().from(handoffs).where(and(eq(handoffs.contactId, contactId), inArray(handoffs.status, OPEN_HANDOFF))).orderBy(desc(handoffs.requestedAt)).limit(1);
  return h ?? null;
}

export async function hasOpenOpportunity(contactId: string, accountId: string | null) {
  const cond = accountId ? sql`(${opportunities.contactId} = ${contactId} OR ${opportunities.accountId} = ${accountId})` : eq(opportunities.contactId, contactId);
  const rows = await db.select({ id: opportunities.id }).from(opportunities).where(and(cond, notInArray(opportunities.stage, ["GANADA", "PERDIDA"]))).limit(1);
  return rows.length > 0;
}

/** Responsable: dueño de la cuenta → dueño del contacto → comercial con menos handoffs abiertos → superusuario. */
export async function pickOwner(contact: Contact): Promise<string | null> {
  const active = await db.select({ id: users.id, role: users.role }).from(users).where(eq(users.active, true));
  const isSeller = (id: string | null | undefined) => !!id && active.some((u) => u.id === id && (u.role === "COMERCIAL" || u.role === "SUPERADMIN"));
  if (contact.accountId) {
    const [acc] = await db.select({ ownerId: accounts.ownerId }).from(accounts).where(eq(accounts.id, contact.accountId));
    if (isSeller(acc?.ownerId)) return acc!.ownerId!;
  }
  if (isSeller(contact.ownerId)) return contact.ownerId!;
  const sellers = active.filter((u) => u.role === "COMERCIAL").map((u) => u.id);
  if (sellers.length) {
    const load = await db
      .select({ ownerId: handoffs.ownerId, n: sql<number>`count(*)::int` })
      .from(handoffs)
      .where(and(inArray(handoffs.ownerId, sellers), inArray(handoffs.status, OPEN_HANDOFF)))
      .groupBy(handoffs.ownerId);
    const byLoad = sellers.map((id) => ({ id, n: load.find((l) => l.ownerId === id)?.n ?? 0 })).sort((a, b) => a.n - b.n);
    return byLoad[0].id;
  }
  const [admin] = await db.select({ id: users.id }).from(users).where(and(eq(users.active, true), eq(users.role, "SUPERADMIN"))).orderBy(asc(users.createdAt)).limit(1);
  return admin?.id ?? null;
}

/** Ficha de handoff Marketing → Ventas (MKT-06 §3), congelada al crear. */
async function buildSummary(contact: Contact, trigger: string) {
  const [diag] = await db.select().from(diagnoses).where(eq(diagnoses.contactId, contact.id)).orderBy(desc(diagnoses.createdAt)).limit(1);
  const [acc] = contact.accountId ? await db.select().from(accounts).where(eq(accounts.id, contact.accountId)) : [];
  const weakest = diag ? [...diag.maturity].sort((a, b) => a.ratio - b.ratio).slice(0, 2).map((b) => b.label) : [];
  return {
    contacto: { nombre: `${contact.firstName} ${contact.lastName}`, cargo: contact.jobTitle, correo: contact.email, telefono: contact.phone, opt_in: contact.marketingOptIn, consentimiento: contact.consentAt },
    cuenta: { empresa: contact.company, tipo: labelOf(COMPANY_TYPES, contact.companyType), segmento: contact.segment, mercado: labelOf(MARKETS, contact.market), account_score: acc?.accountScore ?? null, tier: acc ? TIER_LABEL[acc.tier] : null },
    situacion: { trazabilidad: labelOf(TRACEABILITY_STATUS, contact.traceabilityStatus), diagnostico: diag ? diag.maturity.map((m) => `${m.label}: ${m.level}`).join(" · ") + (diag.recommendedPlan ? ` · plan sugerido: ${PLAN_SUMMARY[diag.recommendedPlan as PlanId]?.name ?? diag.recommendedPlan}${diag.recommendedPilot ? " (con piloto)" : ""}` : "") : "Sin diagnóstico", brechas: weakest },
    intencion: { disparador: HANDOFF_TRIGGER_LABEL[trigger] ?? trigger, lead_score: contact.leadScore, fit: contact.scoreFit, engagement: contact.scoreEngagement, comercial: contact.scoreCommercial, mql: contact.lifecycle !== "LEAD" },
    atribucion: { primer: [contact.firstUtmSource, contact.firstUtmMedium, contact.firstUtmCampaign, contact.firstUtmContent].filter(Boolean).join(" / ") || "directo", ultimo: [contact.lastUtmSource, contact.lastUtmMedium, contact.lastUtmCampaign, contact.lastUtmContent].filter(Boolean).join(" / ") || "directo", cta: contact.lastCtaId },
  };
}

export async function createHandoff(contact: Contact, trigger: string, opts: { userId?: string | null; sendConfirmation?: boolean } = {}): Promise<{ handoff: Handoff; created: boolean }> {
  const existing = await findOpenHandoff(contact.id);
  const isDemo = DEMO_TRIGGERS.includes(trigger);
  if (existing) {
    if (isDemo && !existing.isDemo) {
      await db.update(handoffs).set({ isDemo: true, trigger, summary: await buildSummary(contact, trigger) }).where(eq(handoffs.id, existing.id));
      if (opts.sendConfirmation !== false) await sendTemplateToContact(contact, "d1", { workflow: "WF-04" });
    }
    return { handoff: existing, created: false };
  }
  const general = await getSetting("general");
  const now = new Date();
  const ownerId = await pickOwner(contact);
  const slaDueAt = addBusinessHours(now, general.slaBusinessHours, general.businessStart, general.businessEnd);
  const reassignDueAt = addBusinessHours(now, general.reassignBusinessHours, general.businessStart, general.businessEnd);
  const summary = await buildSummary(contact, trigger);
  const [h] = await db
    .insert(handoffs)
    .values({ contactId: contact.id, accountId: contact.accountId, trigger, isDemo, ownerId, slaDueAt, reassignDueAt, summary })
    .returning();
  if (ownerId && !contact.ownerId) await db.update(contacts).set({ ownerId }).where(eq(contacts.id, contact.id));

  // Confirmación al lead: D1 (demo) o c1 (contacto). Las intenciones detectadas por el sistema no escriben al lead.
  if (opts.sendConfirmation !== false) {
    if (isDemo) await sendTemplateToContact({ ...contact, ownerId: ownerId ?? contact.ownerId }, "d1", { workflow: "WF-04" });
    else if (trigger === "contacto") await sendTemplateToContact({ ...contact, ownerId: ownerId ?? contact.ownerId }, "c1", { workflow: "WF-04" });
  }

  // Aviso al responsable (MKT-06 §3)
  if (ownerId) {
    const [owner] = await db.select().from(users).where(eq(users.id, ownerId));
    const sla = `${fmtDate(slaDueAt, true)} (hora de Ecuador)`;
    await notify({ kind: "handoff_nuevo", title: `Nuevo lead WF-04 · ${contact.company ?? contact.email}`, body: `${contact.firstName} ${contact.lastName} · ${HANDOFF_TRIGGER_LABEL[trigger] ?? trigger} · Lead Score ${contact.leadScore} · primer contacto antes de ${sla}`, href: `/demos/${h.id}`, userIds: [ownerId], dedupeKey: `handoff:${h.id}` });
    if (owner) {
      await sendInternal(owner.email, "int_handoff", {
        empresa: contact.company ?? "",
        tipo_empresa: summary.cuenta.tipo,
        mercado: summary.cuenta.mercado,
        nombre: contact.firstName,
        apellido: contact.lastName,
        cargo: contact.jobTitle ?? "",
        disparador: summary.intencion.disparador,
        lead_score: contact.leadScore,
        estado_trazabilidad: summary.situacion.trazabilidad,
        resumen_diagnostico: summary.situacion.diagnostico,
        utm_source: contact.lastUtmSource ?? contact.firstUtmSource ?? "directo",
        utm_campaign: contact.lastUtmCampaign ?? contact.firstUtmCampaign ?? "—",
        cta_id: contact.lastCtaId ?? "—",
        vencimiento_sla: sla,
        url_crm: `/demos/${h.id}`,
      });
    }
  }
  return { handoff: h, created: true };
}

/** Registra una actividad comercial. Un contacto humano cierra el SLA del handoff abierto. */
export async function logActivity(input: { contactId?: string | null; accountId?: string | null; handoffId?: string | null; type: string; outcome?: string | null; body?: string | null; userId: string; at?: Date }) {
  const at = input.at ?? new Date();
  const human = ["llamada", "correo", "whatsapp", "reunion", "linkedin"].includes(input.type);
  const reached = human && input.outcome !== "sin_respuesta";
  let accountId = input.accountId ?? null;
  if (!accountId && input.contactId) {
    const [c] = await db.select({ accountId: contacts.accountId }).from(contacts).where(eq(contacts.id, input.contactId));
    accountId = c?.accountId ?? null;
  }
  const [row] = await db
    .insert(activities)
    .values({ type: input.type, outcome: input.outcome ?? null, body: input.body ?? null, at, isHumanContact: human, contactId: input.contactId ?? null, accountId, handoffId: input.handoffId ?? null, userId: input.userId })
    .returning();
  if (accountId) await db.update(accounts).set({ lastActivityAt: at }).where(eq(accounts.id, accountId));

  const handoff = input.handoffId
    ? (await db.select().from(handoffs).where(eq(handoffs.id, input.handoffId)))[0]
    : input.contactId
      ? await findOpenHandoff(input.contactId)
      : null;
  if (handoff && human) {
    const patch: Partial<Handoff> = { attempts: handoff.attempts + 1, lastAttemptAt: at };
    if (!handoff.firstContactAt) {
      patch.firstContactAt = at; // el primer intento humano cuenta como primer contacto para el SLA (MKT-08 §5)
      patch.slaMet = at <= handoff.slaDueAt;
      await recordEvent({ contactId: handoff.contactId, type: "FIRST_CONTACT", source: "user", userId: input.userId, data: { handoffId: handoff.id, slaMet: patch.slaMet, outcome: input.outcome } });
    }
    if (handoff.status === "SOLICITADA" && reached) patch.status = "CONTACTADA";
    await db.update(handoffs).set(patch).where(eq(handoffs.id, handoff.id));
  }
  if (input.type === "reunion" && accountId) {
    await recordEvent({ contactId: input.contactId, accountId, type: "ABM_MEETING_CREATED", source: "user", userId: input.userId });
  }
  if (input.outcome === "intencion" && input.contactId) {
    await recordEvent({ contactId: input.contactId, accountId, type: "COMMERCIAL_INTENT_DETECTED", source: "user", userId: input.userId, data: { via: input.type } });
  }
  return row;
}

export async function scheduleDemo(handoffId: string, when: Date, meetingUrl: string, userId: string, sendEmail = true) {
  const [h] = await db.select().from(handoffs).where(eq(handoffs.id, handoffId));
  if (!h) throw new Error("Handoff inexistente");
  await db.update(handoffs).set({ status: "AGENDADA", scheduledFor: when, meetingUrl, reminderSentAt: null, firstContactAt: h.firstContactAt ?? new Date(), slaMet: h.slaMet ?? new Date() <= h.slaDueAt }).where(eq(handoffs.id, handoffId));
  await recordEvent({ contactId: h.contactId, accountId: h.accountId, type: "DEMO_SCHEDULED", source: "user", userId, data: { handoffId, scheduledFor: when.toISOString() } });
  if (sendEmail) {
    const [c] = await db.select().from(contacts).where(eq(contacts.id, h.contactId));
    const [u] = await db.select().from(users).where(eq(users.id, userId));
    const ics = buildIcs({ uid: handoffId, start: when, minutes: 30, title: "Demostración de Terra Link · AG TECH EC", description: `Enlace de la reunión: ${meetingUrl}`, url: meetingUrl, organizerEmail: u?.email, attendeeEmail: c.email });
    return sendTemplateToContact(c, "d2", {
      workflow: "WF-04",
      userId,
      vars: { fecha_demo: fmtLongDate(when), hora_demo: fmtTime(when), enlace_reunion: meetingUrl },
      attachments: [{ filename: "demostracion-terra-link.ics", content: ics, contentType: "text/calendar; method=REQUEST; charset=utf-8" }],
    });
  }
  return null;
}

export async function setHandoffStatus(handoffId: string, status: HandoffStatus, userId: string, notes?: string) {
  const [h] = await db.select().from(handoffs).where(eq(handoffs.id, handoffId));
  if (!h) throw new Error("Handoff inexistente");
  const now = new Date();
  const patch: Partial<Handoff> = { status };
  if (notes) patch.notes = [h.notes, notes].filter(Boolean).join("\n");
  if (status === "REALIZADA") {
    patch.completedAt = now;
    await recordEvent({ contactId: h.contactId, accountId: h.accountId, type: "DEMO_COMPLETED", source: "user", userId, data: { handoffId } });
  }
  if (status === "NO_ASISTIO") {
    patch.noShowAt = now;
    await recordEvent({ contactId: h.contactId, accountId: h.accountId, type: "DEMO_NO_SHOW", source: "user", userId, data: { handoffId } });
  }
  if (status === "CERRADA_SIN_RESPUESTA" || status === "DESCARTADA") patch.closedAt = now;
  await db.update(handoffs).set(patch).where(eq(handoffs.id, handoffId));
  return h;
}
