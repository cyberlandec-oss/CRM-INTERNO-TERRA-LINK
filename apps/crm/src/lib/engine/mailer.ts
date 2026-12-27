import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { contacts, emailMessages, emailTemplates, newToken, users, type Contact, type EmailTemplate } from "@/db/schema";
import { EXTRA_TEMPLATES } from "@/lib/email/templates-extra";
import { PLAN_TEMPLATES } from "@/lib/email/templates-plan";
import { renderEmail, type RenderInput } from "@/lib/email/render";
import { deliver } from "@/lib/email/transport";
import { COMPANY_TYPES, MARKETS, RESOURCES, SOLUTION_SLUG, TRACEABILITY_STATUS, labelOf } from "@/lib/options";
import { getSetting } from "@/lib/settings";
import { env } from "@/lib/util/env";
import { agendaReady, bookingUrl } from "@/lib/booking-link";

export const ALL_DEFAULT_TEMPLATES = [...PLAN_TEMPLATES, ...EXTRA_TEMPLATES];

export async function getTemplate(key: string): Promise<EmailTemplate | null> {
  const [row] = await db.select().from(emailTemplates).where(eq(emailTemplates.key, key));
  if (row) return row;
  const def = ALL_DEFAULT_TEMPLATES.find((t) => t.key === key);
  if (!def) return null;
  return { ...def, active: true, version: 0, updatedAt: new Date(), updatedBy: null } as EmailTemplate;
}

export function preferencesUrl(contact: Pick<Contact, "prefToken">) {
  return `${env.publicUrl}/preferencias?t=${encodeURIComponent(contact.prefToken)}`;
}

export function whatsappUrl(contact: Pick<Contact, "firstName" | "company">, intent: string) {
  const msg = `Hola, soy ${contact.firstName}${contact.company ? ` de ${contact.company}` : ""}. ${intent}`;
  return `https://wa.me/${env.whatsappNumber}?text=${encodeURIComponent(msg)}`;
}

async function agendaPublished() {
  const rows = await db.select({ agenda: users.agenda }).from(users).where(and(eq(users.active, true), inArray(users.role, ["COMERCIAL", "SUPERADMIN"])));
  return rows.some((r) => agendaReady(r.agenda));
}

/** Variables disponibles en todas las plantillas (lista visible en el editor). */
export async function contactVars(contact: Contact, extra: Record<string, string | number | null | undefined> = {}) {
  const general = await getSetting("general");
  let owner: { name: string; email: string; title: string | null } | undefined;
  if (contact.ownerId) {
    [owner] = await db.select({ name: users.name, email: users.email, title: users.title }).from(users).where(eq(users.id, contact.ownerId));
  }
  const resourceId = (extra.resource_id as string | undefined) ?? contact.firstResourceId ?? undefined;
  const resource = resourceId ? RESOURCES[resourceId] : undefined;
  const el = resource ? (resource.title.startsWith("Guía") ? "la " : "el ") + resource.title : "";
  return {
    nombre: contact.firstName,
    apellido: contact.lastName,
    empresa: contact.company ?? "su organización",
    cargo: contact.jobTitle ?? "",
    email: contact.email,
    tipo_empresa: labelOf(COMPANY_TYPES, contact.companyType),
    mercado: labelOf(MARKETS, contact.market),
    estado_trazabilidad: labelOf(TRACEABILITY_STATUS, contact.traceabilityStatus),
    segmento: contact.segment ?? "",
    solucion: SOLUTION_SLUG[contact.segment ?? ""] ?? "",
    recurso: resource?.title ?? "",
    el_recurso: el,
    url_recurso: resource ? general.siteUrl.replace(/\/$/, "") + resource.pdf : "",
    url_preferencias: preferencesUrl(contact),
    url_whatsapp: whatsappUrl(contact, "Acabo de escribirles desde agtech.ec."),
    responsable: owner?.name ?? general.senderName,
    lead_score: contact.leadScore,
    // Agenda propia del CRM si algún comercial la publicó; si no, el calendario externo de Configuración o un correo.
    enlace_reservas: (await agendaPublished()) ? bookingUrl(contact.id) : general.bookingUrl || `mailto:${owner?.email ?? general.replyTo}`,
    ...extra,
  } as Record<string, string | number | null | undefined>;
}

export type SendResult = { status: "SENT" | "OUTBOX" | "FAILED" | "SKIPPED"; messageId?: string; reason?: string };

type SendOptions = {
  workflow?: string;
  vars?: Record<string, string | number | null | undefined>;
  userId?: string | null; // usuario que envía (correos manuales)
  override?: Partial<RenderInput>;
  attachments?: { filename: string; content: string; contentType: string }[];
  campaignId?: string;
  /** Para campañas a contactos con preferencia "solo recursos". */
  allowSoloRecursos?: boolean;
  /** false = sin seguimiento de clics (enlaces de un solo uso: no se guardan en la tabla de enlaces). */
  track?: boolean;
  /** Textos secretos (p. ej. el enlace de acceso a la demo) que se borran del correo guardado una vez enviado. */
  redact?: string[];
};

/** Reglas de consentimiento: un correo de marketing exige opt-in y no estar suprimido (MKT-00 §9). */
export function canReceive(contact: Contact, transactional: boolean, opts: { allowSoloRecursos?: boolean } = {}): { ok: boolean; reason?: string } {
  if (contact.bounced) return { ok: false, reason: "rebote" };
  if (transactional) return { ok: true };
  if (contact.suppressed) return { ok: false, reason: "MARKETING_SUPPRESSED" };
  if (!contact.marketingOptIn) return { ok: false, reason: "sin_opt_in" };
  if (contact.contentPreference === "solo_recursos" && !opts.allowSoloRecursos) return { ok: false, reason: "preferencia_solo_recursos" };
  return { ok: true };
}

export async function sendTemplateToContact(contactOrId: Contact | string, key: string, opts: SendOptions = {}): Promise<SendResult> {
  const contact = typeof contactOrId === "string" ? (await db.select().from(contacts).where(eq(contacts.id, contactOrId)))[0] : contactOrId;
  if (!contact) return { status: "SKIPPED", reason: "contacto_inexistente" };
  const tpl = await getTemplate(key);
  if (!tpl) return { status: "SKIPPED", reason: `plantilla_inexistente:${key}` };
  if (!tpl.active && !opts.userId) return { status: "SKIPPED", reason: "plantilla_inactiva" };
  const allowed = canReceive(contact, tpl.transactional, opts);
  if (!allowed.ok) return { status: "SKIPPED", reason: allowed.reason };

  const general = await getSetting("general");
  const vars = await contactVars(contact, opts.vars);
  let senderName = general.senderName;
  let senderTitle = general.senderTitle;
  let replyTo = general.replyTo;
  // WF-04: remitente = responsable asignado (MKT-06 §2)
  const senderId = opts.userId ?? (tpl.workflow === "WF-04" ? contact.ownerId : null);
  if (senderId) {
    const [u] = await db.select().from(users).where(eq(users.id, senderId));
    if (u) {
      senderName = u.name;
      senderTitle = u.title ?? senderTitle;
      replyTo = u.email;
    }
  }
  const token = newToken();
  const input: RenderInput = { ...tpl, ...opts.override };
  const marketing = !tpl.transactional;
  const rendered = renderEmail(input, {
    vars,
    token,
    publicUrl: env.publicUrl,
    siteUrl: general.siteUrl,
    kind: marketing ? "marketing" : "transaccional",
    senderName,
    senderTitle,
    companyLegalName: general.companyLegalName,
    preferencesUrl: preferencesUrl(contact),
    track: opts.track,
  });
  const [msg] = await db
    .insert(emailMessages)
    .values({
      token,
      contactId: contact.id,
      toEmail: contact.email,
      templateKey: key,
      workflow: opts.workflow ?? tpl.workflow,
      transactional: tpl.transactional,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      links: rendered.links,
      status: "QUEUED",
      sentById: opts.userId ?? null,
      campaignId: opts.campaignId ?? null,
    })
    .returning({ id: emailMessages.id });

  const unsubscribe = `${env.publicUrl}/api/public/unsubscribe/${encodeURIComponent(contact.prefToken)}`;
  try {
    const res = await deliver({
      to: contact.email,
      fromName: `${senderName} · AGRODEVEC`,
      replyTo,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      headers: marketing ? { "List-Unsubscribe": `<${unsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : undefined,
      attachments: opts.attachments,
    });
    // Un enlace de un solo uso no se conserva en el correo guardado cuando ya salió por SMTP. En modo prueba (OUTBOX)
    // se conserva: es la única copia y el equipo la reenvía a mano.
    const redactions = res.status === "SENT" ? (opts.redact ?? []).filter((x) => x.length >= 16) : [];
    const scrub = (t: string) => redactions.reduce((acc, x) => acc.split(x).join("[enlace de un solo uso, ya enviado]"), t);
    await db.update(emailMessages).set({ status: res.status, sentAt: new Date(), providerId: res.providerId, ...(redactions.length ? { html: scrub(rendered.html), text: scrub(rendered.text) } : {}) }).where(eq(emailMessages.id, msg.id));
    return { status: res.status, messageId: msg.id };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    await db.update(emailMessages).set({ status: "FAILED", error }).where(eq(emailMessages.id, msg.id));
    console.error(JSON.stringify({ level: "error", msg: "email_failed", template: key, messageId: msg.id, error }));
    return { status: "FAILED", messageId: msg.id, reason: error };
  }
}

/** Correo interno al equipo (avisos de handoff, SLA, alertas). */
export async function sendInternal(toEmail: string, key: string, vars: Record<string, string | number | null | undefined>) {
  const tpl = await getTemplate(key);
  if (!tpl) return { status: "SKIPPED" as const };
  const general = await getSetting("general");
  const fixed = { ...vars } as Record<string, string | number | null | undefined>;
  if (typeof fixed.url_crm === "string" && fixed.url_crm.startsWith("/")) fixed.url_crm = env.publicUrl + fixed.url_crm;
  const token = newToken();
  const rendered = renderEmail(tpl, {
    vars: fixed,
    token,
    publicUrl: env.publicUrl,
    siteUrl: general.siteUrl,
    kind: "interno",
    senderName: "CRM",
    senderTitle: "",
    companyLegalName: general.companyLegalName,
    track: false,
  });
  const [msg] = await db
    .insert(emailMessages)
    .values({ token, toEmail, templateKey: key, workflow: "INTERNO", transactional: true, subject: rendered.subject, html: rendered.html, text: rendered.text, status: "QUEUED" })
    .returning({ id: emailMessages.id });
  try {
    const res = await deliver({ to: toEmail, fromName: "CRM AGRODEVEC", subject: rendered.subject, html: rendered.html, text: rendered.text });
    await db.update(emailMessages).set({ status: res.status, sentAt: new Date(), providerId: res.providerId }).where(eq(emailMessages.id, msg.id));
    return { status: res.status };
  } catch (e) {
    await db.update(emailMessages).set({ status: "FAILED", error: String(e) }).where(eq(emailMessages.id, msg.id));
    return { status: "FAILED" as const };
  }
}
