import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { emailTemplates, users } from "@/db/schema";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, Flash, PageHead } from "@/components/ui";
import { can, requireUser } from "@/lib/auth/session";
import { ALL_DEFAULT_TEMPLATES } from "@/lib/engine/mailer";
import { previewHtml, VARIABLE_HELP } from "@/lib/email/preview";
import { deliver } from "@/lib/email/transport";
import { fmtDate } from "@/lib/time/business";
import { audit } from "@/lib/util/audit";
import { back, bool, opt, s } from "@/lib/util/form";

export const metadata: Metadata = { title: "Plantilla" };

async function saveTemplate(key: string, fd: FormData) {
  "use server";
  const user = await requireUser(["MARKETING"]);
  const [t] = await db.select().from(emailTemplates).where(eq(emailTemplates.key, key));
  if (!t) back("/correos", { error: "Plantilla inexistente." });
  const subject = s(fd, "subject", 300);
  const body = s(fd, "body", 20000);
  if (!subject || !body) back(`/correos/plantillas/${key}`, { error: "Asunto y texto son obligatorios." });
  const banned = /((?<!no )(garantiza|certifica)(mos)? (el )?cumplimiento|certificado eudr|100 ?% (libre|cumplimiento))/i;
  if (banned.test(subject + body)) back(`/correos/plantillas/${key}`, { error: "El texto promete o certifica cumplimiento EUDR. Use «organiza la evidencia» (H01-COPY, lista negra)." });
  await db.update(emailTemplates).set({
    subject, body,
    preheader: opt(fd, "preheader", 300),
    ctaLabel: opt(fd, "ctaLabel", 120), ctaUrl: opt(fd, "ctaUrl", 600),
    cta2Label: opt(fd, "cta2Label", 120), cta2Url: opt(fd, "cta2Url", 600),
    utmContent: opt(fd, "utmContent", 80), utmCampaign: opt(fd, "utmCampaign", 80),
    active: bool(fd, "active"),
    needsReview: bool(fd, "approve") ? false : t.needsReview,
    version: t.version + 1,
    updatedBy: user.email,
  }).where(eq(emailTemplates.key, key));
  await audit("template.update", { userId: user.id, entityType: "template", entityId: key, detail: { version: t.version + 1 } });
  back(`/correos/plantillas/${key}`, { ok: `Guardada (versión ${t.version + 1}).` });
}

async function resetTemplate(key: string) {
  "use server";
  const user = await requireUser(["MARKETING"]);
  const def = ALL_DEFAULT_TEMPLATES.find((t) => t.key === key);
  if (!def) back(`/correos/plantillas/${key}`, { error: "No hay versión original." });
  await db.update(emailTemplates).set({ subject: def!.subject, preheader: def!.preheader, body: def!.body, ctaLabel: def!.ctaLabel, ctaUrl: def!.ctaUrl, cta2Label: def!.cta2Label, cta2Url: def!.cta2Url, updatedBy: user.email }).where(eq(emailTemplates.key, key));
  await audit("template.reset", { userId: user.id, entityType: "template", entityId: key });
  back(`/correos/plantillas/${key}`, { ok: "Texto original del plan restaurado." });
}

async function testSend(key: string) {
  "use server";
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const [t] = await db.select().from(emailTemplates).where(eq(emailTemplates.key, key));
  const [u] = await db.select().from(users).where(eq(users.id, user.id));
  const r = await previewHtml(t);
  const res = await deliver({ to: u.email, fromName: "Prueba · AG TECH EC", subject: `[PRUEBA] ${r.subject}`, html: r.html, text: r.text });
  back(`/correos/plantillas/${key}`, { ok: res.status === "SENT" ? `Prueba enviada a ${u.email}.` : "Modo prueba: no hay SMTP. Revise la vista previa." });
}

export default async function TemplatePage({ params, searchParams }: PageProps<"/correos/plantillas/[key]">) {
  const user = await requireUser();
  const { key } = await params;
  const sp = await searchParams;
  const [t] = await db.select().from(emailTemplates).where(eq(emailTemplates.key, key));
  if (!t) notFound();
  const preview = await previewHtml(t);
  const editor = can(user, ["MARKETING"]);
  return (
    <>
      <PageHead crumbs={[{ href: "/correos", label: "Plantillas" }]} title={`${t.key} · ${t.name}`} sub={<>{t.workflow} · {t.kind} · {t.transactional ? "transaccional (no exige opt-in, no cuenta para el tope de frecuencia)" : "marketing (exige opt-in; respeta el tope de frecuencia)"} · versión {t.version} · {fmtDate(t.updatedAt, true)} por {t.updatedBy ?? "—"}</>} />
      <Flash sp={sp} />
      {t.needsReview && <p className="notice warn" style={{ marginBottom: 16 }}>Plantilla nueva redactada por el CRM (el plan no la incluía). Revise el texto y marque «Aprobada» al guardar.</p>}
      <div className="grid grid-2">
        <form action={saveTemplate.bind(null, key)} className="card stack">
          <div className="field"><label htmlFor="subject">Asunto</label><input id="subject" name="subject" type="text" defaultValue={t.subject} disabled={!editor} /></div>
          <div className="field"><label htmlFor="preheader">Preheader</label><input id="preheader" name="preheader" type="text" defaultValue={t.preheader ?? ""} disabled={!editor} /></div>
          <div className="field"><label htmlFor="body">Texto (sin el saludo: se agrega «Hola, {"{{nombre}}"}:»)</label><textarea id="body" name="body" defaultValue={t.body} style={{ minHeight: 300 }} disabled={!editor} /></div>
          <div className="form-grid">
            <div className="field"><label htmlFor="ctaLabel">Botón</label><input id="ctaLabel" name="ctaLabel" type="text" defaultValue={t.ctaLabel ?? ""} disabled={!editor} /></div>
            <div className="field"><label htmlFor="ctaUrl">Enlace del botón</label><input id="ctaUrl" name="ctaUrl" type="text" defaultValue={t.ctaUrl ?? ""} disabled={!editor} /></div>
            <div className="field"><label htmlFor="cta2Label">Enlace secundario</label><input id="cta2Label" name="cta2Label" type="text" defaultValue={t.cta2Label ?? ""} disabled={!editor} /></div>
            <div className="field"><label htmlFor="cta2Url">URL secundaria</label><input id="cta2Url" name="cta2Url" type="text" defaultValue={t.cta2Url ?? ""} disabled={!editor} /></div>
            <div className="field"><label htmlFor="utmCampaign">utm_campaign</label><input id="utmCampaign" name="utmCampaign" type="text" defaultValue={t.utmCampaign ?? ""} disabled={!editor} /></div>
            <div className="field"><label htmlFor="utmContent">utm_content</label><input id="utmContent" name="utmContent" type="text" defaultValue={t.utmContent ?? ""} disabled={!editor} /></div>
          </div>
          <label className="checkbox"><input type="checkbox" name="active" defaultChecked={t.active} disabled={!editor} /> Activa (los workflows la envían)</label>
          {t.needsReview && <label className="checkbox"><input type="checkbox" name="approve" disabled={!editor} /> Aprobada por Marketing</label>}
          <p className="hint">Variables: {VARIABLE_HELP.map((v) => `{{${v}}}`).join(" ")}. Enlaces relativos (/demo) van al sitio con UTM automáticos.</p>
          {editor && <div className="row"><SubmitButton>Guardar</SubmitButton></div>}
        </form>
        <div className="stack">
          <section className="card">
            <div className="row-between"><h2>Vista previa (datos ficticios)</h2><Badge>{preview.subject}</Badge></div>
            <iframe className="email-frame mt" title={`Vista previa de ${t.key}`} srcDoc={preview.html} sandbox="" />
          </section>
          <div className="row">
            {can(user, ["MARKETING", "COMERCIAL"]) && <form action={testSend.bind(null, key)}><SubmitButton className="btn btn-secondary" pendingText="Enviando…">Enviarme una prueba</SubmitButton></form>}
            {editor && ALL_DEFAULT_TEMPLATES.some((d) => d.key === key) && <form action={resetTemplate.bind(null, key)}><SubmitButton className="btn btn-ghost" confirm="¿Restaurar el texto original del plan?">Restaurar texto original</SubmitButton></form>}
          </div>
        </div>
      </div>
    </>
  );
}
