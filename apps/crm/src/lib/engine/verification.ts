import { RESOURCES } from "@/lib/options";
import { createHash } from "node:crypto";
import { and, desc, eq, gte, isNotNull, isNull, lt, or } from "drizzle-orm";
import { db } from "@/db";
import { contacts, emailMessages, newToken, pendingSubmissions, type PendingSubmission } from "@/db/schema";
import { validateAnswers } from "@/lib/diagnosis/score";
import { renderEmail } from "@/lib/email/render";
import { deliver } from "@/lib/email/transport";
import { getSetting } from "@/lib/settings";
import { env } from "@/lib/util/env";
import { recordEvent } from "./events";
import { ingestDiagnosis, ingestLead, validateLeadPayload, type LeadPayload } from "./ingest";
import { getTemplate } from "./mailer";
import { linkVisitor } from "./web";

/**
 * WF-01 · Confirmación del correo antes de ingresar al CRM.
 * El sitio envía el formulario completo; aquí queda pendiente y se manda un enlace de un solo uso.
 * Al abrirlo (POST desde la página /confirmar del sitio, nunca un GET que un antivirus de correo pueda «hacer clic»)
 * el envío entra al CRM exactamente como antes: contacto, scoring, correos, handoff y aviso al equipo.
 */
export type PendingKind = "diagnosis" | "demo" | "contact" | "resource";
export const VERIFY_HOURS = 24;
const RESEND_COOLDOWN_MS = 60_000;
const MAX_SENDS_PER_DAY = 5;
const REVIEW_DAYS = 30; // el enlace sigue mostrando los resultados durante 30 días

const hash = (t: string) => createHash("sha256").update(t).digest("hex");
const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const ACTION: Record<PendingKind, { long: string; short: string }> = {
  diagnosis: { long: "ver el resultado de su diagnóstico de trazabilidad", short: "ver su diagnóstico" },
  demo: { long: "solicitar una demostración de Terra Link", short: "confirmar su demostración" },
  contact: { long: "escribir al equipo de Terra Link", short: "enviar su mensaje" },
  resource: { long: "descargar el recurso que solicitó", short: "descargar el recurso" },
};

type CreateInput = { kind: PendingKind; requestId?: string; contact: Partial<LeadPayload>; answers?: unknown };
export type CreateResult = { ok: true; pendingId: string; email: string; status: string; testLink?: string | null } | { ok: false; error: string; fields?: Record<string, string> };

export async function createPending(input: CreateInput): Promise<CreateResult> {
  const kind = input.kind;
  if (!["diagnosis", "demo", "contact", "resource"].includes(kind)) return { ok: false, error: "invalid_kind" };
  const lead = { ...input.contact, type: kind === "diagnosis" ? "diagnosis" : kind } as LeadPayload;
  const fields = validateLeadPayload(lead);
  if (Object.keys(fields).length) return { ok: false, error: "validation", fields };
  let payload: Record<string, unknown> = { requestId: input.requestId ?? crypto.randomUUID(), lead };
  if (kind === "diagnosis") {
    const checked = validateAnswers(input.answers);
    if (!checked.ok) return { ok: false, error: "incomplete" };
    payload = { ...payload, answers: checked.answers };
  }
  const email = str(lead.email, 254).toLowerCase();
  const now = new Date();

  // Límite por correo: evita usar el formulario para bombardear una bandeja ajena.
  const today = await db.select({ sends: pendingSubmissions.sends }).from(pendingSubmissions).where(and(eq(pendingSubmissions.email, email), gte(pendingSubmissions.lastSentAt, new Date(now.getTime() - 86_400_000))));
  if (today.reduce((s, r) => s + r.sends, 0) >= MAX_SENDS_PER_DAY) return { ok: false, error: "too_many" };

  const token = newToken();
  const expiresAt = new Date(now.getTime() + VERIFY_HOURS * 3_600_000);
  // Un mismo correo y tipo sin confirmar se reutiliza (el último formulario manda; el enlace anterior deja de valer).
  const [open] = await db.select().from(pendingSubmissions).where(and(eq(pendingSubmissions.email, email), eq(pendingSubmissions.kind, kind), isNull(pendingSubmissions.confirmedAt), gte(pendingSubmissions.expiresAt, now))).orderBy(desc(pendingSubmissions.createdAt)).limit(1);
  let row: PendingSubmission;
  if (open) {
    [row] = await db.update(pendingSubmissions).set({ payload, tokenHash: hash(token), expiresAt, sends: open.sends + 1, lastSentAt: now }).where(eq(pendingSubmissions.id, open.id)).returning();
  } else {
    [row] = await db.insert(pendingSubmissions).values({ kind, email, payload, tokenHash: hash(token), expiresAt }).returning();
  }
  const sent = await sendVerification(row, token);
  return { ok: true, pendingId: row.id, email, status: sent.status, testLink: sent.testLink };
}

export async function resendPending(pendingId: string): Promise<{ ok: boolean; error?: string; status?: string; waitSeconds?: number; testLink?: string | null }> {
  const [row] = await db.select().from(pendingSubmissions).where(eq(pendingSubmissions.id, pendingId));
  if (!row) return { ok: false, error: "not_found" };
  if (row.confirmedAt) return { ok: false, error: "already_confirmed" };
  const now = Date.now();
  const wait = row.lastSentAt.getTime() + RESEND_COOLDOWN_MS - now;
  if (wait > 0) return { ok: false, error: "cooldown", waitSeconds: Math.ceil(wait / 1000) };
  if (row.sends >= MAX_SENDS_PER_DAY) return { ok: false, error: "too_many" };
  const token = newToken();
  await db.update(pendingSubmissions).set({ tokenHash: hash(token), expiresAt: new Date(now + VERIFY_HOURS * 3_600_000), sends: row.sends + 1, lastSentAt: new Date(now) }).where(eq(pendingSubmissions.id, row.id));
  const sent = await sendVerification(row, token);
  return { ok: true, status: sent.status, testLink: sent.testLink };
}

export type ConfirmResult =
  | { ok: true; kind: PendingKind; contactId: string; firstName: string; company: string; companyType: string; answers?: Record<string, unknown>; resourceId?: string; alreadyConfirmed: boolean }
  | { ok: false; error: "invalid" | "expired" | "pending" | "ingest_failed" };

function publicData(row: PendingSubmission, alreadyConfirmed: boolean): ConfirmResult {
  const p = row.payload as { lead: LeadPayload; answers?: Record<string, unknown> };
  return { ok: true, kind: row.kind as PendingKind, contactId: row.contactId ?? "", firstName: p.lead.firstName, company: p.lead.company, companyType: p.lead.companyType, answers: p.answers, resourceId: p.lead.resourceId, alreadyConfirmed };
}

/** Abre el enlace: ingresa el envío al CRM (una sola vez) y devuelve lo necesario para mostrar el resultado. */
export async function confirmPending(token: string): Promise<ConfirmResult> {
  if (!token || token.length < 20) return { ok: false, error: "invalid" };
  const [row] = await db.select().from(pendingSubmissions).where(eq(pendingSubmissions.tokenHash, hash(token)));
  if (!row) return { ok: false, error: "invalid" };
  if (row.confirmedAt) {
    if (row.confirmedAt.getTime() < Date.now() - REVIEW_DAYS * 86_400_000) return { ok: false, error: "expired" };
    return publicData(row, true);
  }
  if (row.expiresAt.getTime() < Date.now()) return { ok: false, error: "expired" };

  // Reclamo atómico: si dos pestañas abren el enlace a la vez, solo una ingresa el envío.
  const [claimed] = await db.update(pendingSubmissions).set({ confirmedAt: new Date() }).where(and(eq(pendingSubmissions.id, row.id), isNull(pendingSubmissions.confirmedAt))).returning();
  if (!claimed) {
    const [again] = await db.select().from(pendingSubmissions).where(eq(pendingSubmissions.id, row.id));
    return again?.contactId ? publicData(again, true) : { ok: false, error: "pending" };
  }

  const p = row.payload as { requestId: string; lead: LeadPayload; answers?: unknown };
  try {
    const result = row.kind === "diagnosis"
      ? await ingestDiagnosis({ requestId: p.requestId, contact: { ...p.lead, emailVerified: true }, answers: p.answers })
      : await ingestLead({ ...p.lead, requestId: p.requestId, type: row.kind as "demo" | "contact" | "resource", emailVerified: true });
    if (!result.ok) throw new Error(result.error);
    const now = new Date();
    const [c] = await db.select({ id: contacts.id, accountId: contacts.accountId, verified: contacts.emailVerifiedAt }).from(contacts).where(eq(contacts.id, result.contactId));
    if (c && !c.verified) await db.update(contacts).set({ emailVerifiedAt: now }).where(eq(contacts.id, c.id));
    await recordEvent({ contactId: result.contactId, accountId: c?.accountId ?? null, type: "EMAIL_VERIFIED", source: "site", dedupeKey: `${p.requestId}:verified`, data: { form: row.kind } });
    // MKT-15: une el recorrido previo en el sitio (cookie agrodevec_vid, solo si aceptó analítica)
    const vid = (p.lead as { visitorId?: string }).visitorId;
    if (vid) await linkVisitor(vid, result.contactId).catch((e) => console.error(JSON.stringify({ level: "error", msg: "link_visitor_failed", error: String(e) })));
    const [done] = await db.update(pendingSubmissions).set({ contactId: result.contactId }).where(eq(pendingSubmissions.id, row.id)).returning();
    return publicData(done, false);
  } catch (e) {
    // Se libera para que el enlace pueda reintentarse.
    await db.update(pendingSubmissions).set({ confirmedAt: null }).where(eq(pendingSubmissions.id, row.id));
    console.error(JSON.stringify({ level: "error", msg: "confirm_ingest_failed", pendingId: row.id, error: String(e) }));
    return { ok: false, error: "ingest_failed" };
  }
}

/** Estado para la pestaña original del formulario (consulta periódica mientras la persona abre su correo). */
export async function pendingStatus(pendingId: string): Promise<ConfirmResult | { ok: true; confirmed: false; expired: boolean }> {
  const [row] = await db.select().from(pendingSubmissions).where(eq(pendingSubmissions.id, pendingId));
  if (!row) return { ok: false, error: "invalid" };
  if (row.confirmedAt && row.contactId) return publicData(row, true);
  return { ok: true, confirmed: false, expired: row.expiresAt.getTime() < Date.now() };
}

/** LOPDP: sin confirmar → se borran a los 7 días; confirmados → a los 30 (sus datos ya viven en el contacto). */
export async function purgePending(): Promise<number> {
  const now = Date.now();
  const res = await db.delete(pendingSubmissions).where(or(
    and(isNull(pendingSubmissions.confirmedAt), lt(pendingSubmissions.createdAt, new Date(now - 7 * 86_400_000))),
    and(isNotNull(pendingSubmissions.confirmedAt), lt(pendingSubmissions.confirmedAt, new Date(now - REVIEW_DAYS * 86_400_000))),
  )).returning({ id: pendingSubmissions.id });
  return res.length;
}

/**
 * Modo prueba (sin SMTP): con CRM_VERIFY_TEST_LINKS=1 el enlace se devuelve al sitio para poder probar el flujo.
 * Nunca activar en producción con SMTP real: cualquiera podría confirmar un correo ajeno.
 */
export const exposeTestLinks = () => process.env.CRM_VERIFY_TEST_LINKS === "1";

async function sendVerification(row: PendingSubmission, token: string): Promise<{ status: string; testLink: string | null }> {
  const tpl = await getTemplate("vf1");
  if (!tpl) return { status: "SKIPPED", testLink: null };
  const general = await getSetting("general");
  const lead = (row.payload as { lead: LeadPayload }).lead;
  const kind = row.kind as PendingKind;
  // El dominio sale siempre de la configuración del CRM, nunca del formulario (no se puede desviar el enlace).
  const base = lead.origin === "landing" && env.landingsUrl ? env.landingsUrl : general.siteUrl.replace(/\/$/, "");
  const url = `${base}/confirmar?t=${encodeURIComponent(token)}`;
  const rendered = renderEmail(tpl, {
    vars: { nombre: lead.firstName, empresa: lead.company, accion: kind === "resource" && lead.resourceId && RESOURCES[lead.resourceId] ? `descargar «${RESOURCES[lead.resourceId].title}»` : ACTION[kind].long, accion_corta: ACTION[kind].short, url_confirmacion: url },
    token: newToken(),
    publicUrl: env.publicUrl,
    siteUrl: general.siteUrl,
    kind: "transaccional",
    senderName: general.senderName,
    senderTitle: general.senderTitle,
    companyLegalName: general.companyLegalName,
    track: false, // el enlace lleva un token de un solo uso: no pasa por el redireccionador de clics
  });
  // En la bandeja del CRM no se guarda el enlace real (es una credencial de un solo uso).
  const masked = (s: string) => s.split(token).join("[enlace de un solo uso]");
  const [msg] = await db.insert(emailMessages).values({ toEmail: row.email, templateKey: "vf1", workflow: "WF-01", transactional: true, subject: rendered.subject, html: masked(rendered.html), text: masked(rendered.text), status: "QUEUED" }).returning({ id: emailMessages.id });
  try {
    const res = await deliver({ to: row.email, fromName: `${general.senderName} · AGRODEVEC`, replyTo: general.replyTo, subject: rendered.subject, html: rendered.html, text: rendered.text });
    await db.update(emailMessages).set({ status: res.status, sentAt: new Date(), providerId: res.providerId }).where(eq(emailMessages.id, msg.id));
    return { status: res.status, testLink: res.status === "OUTBOX" && exposeTestLinks() ? url : null };
  } catch (e) {
    await db.update(emailMessages).set({ status: "FAILED", error: String(e) }).where(eq(emailMessages.id, msg.id));
    return { status: "FAILED", testLink: null };
  }
}
