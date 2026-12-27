import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { and, desc, eq, gte, inArray, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { accounts, contacts, diagnoses, events, handoffs, trials, users, type Contact, type Trial } from "@/db/schema";
import { afterChange } from "@/lib/engine/lifecycle";
import { recordEvent } from "@/lib/engine/events";
import { sendInternal, sendTemplateToContact } from "@/lib/engine/mailer";
import { notify } from "@/lib/engine/notify";
import { getSetting } from "@/lib/settings";
import { businessHoursBetween, fmtDate, fmtLongDate } from "@/lib/time/business";
import { env } from "@/lib/util/env";
import { evaluateTrial, type TrialProfile } from "./evaluate";
import { TerraLinkError, terraLink, terraLinkConfigured } from "./terralink";

/**
 * Demo de autoservicio en el CRM (MKT-16). Flujo:
 *   solicitud (formulario o diagnóstico) → handoff WF-04 → diagnóstico completado → evaluación A/B/ABM/C →
 *   A/B: provisión automática en Terra Link + T0 con el enlace · ABM/C: cola de revisión (aprobar, demo guiada, rechazar) →
 *   eventos de uso de Terra Link (`/api/ingest/trial`) → puntaje y serie WF-04T (T1–T4, avisos internos).
 * Los bloqueos nunca rechazan: mandan a revisión. El enlace de acceso no se guarda.
 */

export const TRIAL_LIVE = ["SOLICITADA", "EN_REVISION", "APROBADA", "PROVISIONADA", "ACTIVA", "POR_VENCER", "ERROR_PROVISION"];
export const TRIAL_STATUS_LABEL: Record<string, string> = {
  SOLICITADA: "Solicitada", EN_REVISION: "En revisión", APROBADA: "Aprobada", PROVISIONADA: "Otorgada (sin ingreso)", ACTIVA: "Activa",
  POR_VENCER: "Por vencer", VENCIDA: "Vencida", CONVERTIDA: "Convertida", CERRADA: "Cerrada", RECHAZADA: "Rechazada", GUIADA: "Demo guiada", ERROR_PROVISION: "Error al otorgar",
};
export const PROFILE_LABEL: Record<TrialProfile, string> = { EXPORTER: "Exportador / procesador", COOP: "Acopiador / cooperativa", BUYER: "Comprador / importador" };
const MILESTONE_LABEL: Record<string, string> = { PLOT: "cargó una parcela", DOCUMENT: "subió un documento", LOT: "formó un lote", DD_CASE: "abrió un expediente", AI_CONNECTED: "conectó el asistente de IA", IMPORT: "importó datos" };
const BLOCK_LABEL: Record<string, string> = { B: "Trazabilidad de la cadena", C: "Geolocalización", D: "Evidencia y documentos", E: "Herramientas y datos" };
const RECORRIDO: Record<TrialProfile, string> = {
  EXPORTER: "1) Abra un lote de ejemplo y revise «qué le falta». 2) Siga el origen hasta las parcelas. 3) Abra el expediente de debida diligencia.",
  COOP: "1) Revise los productores y sus parcelas (punto y polígono). 2) Registre una entrega. 3) Forme un lote con recepciones.",
  BUYER: "1) Abra el lote que le compartió su proveedor. 2) Revise el origen y la evidencia, en solo lectura. 3) Pruebe la descarga del paquete compartido.",
};
const DAY = 86_400_000;

const newRef = () => `trl_${randomBytes(9).toString("base64url")}`;
const domainOf = (email: string) => email.split("@")[1]?.toLowerCase() ?? "";

export async function getTrialRules() {
  const general = await getSetting("general");
  return general.trial;
}

/** Evalúa y registra la demo cuando hay una solicitud abierta y el diagnóstico está completo. Idempotente. */
export async function considerTrial(contactId: string): Promise<Trial | null> {
  const [contact] = await db.select().from(contacts).where(eq(contacts.id, contactId));
  if (!contact) return null;
  const [handoff] = await db.select().from(handoffs).where(and(eq(handoffs.contactId, contactId), eq(handoffs.isDemo, true), inArray(handoffs.status, ["SOLICITADA", "CONTACTADA", "AGENDADA"]))).orderBy(desc(handoffs.requestedAt)).limit(1);
  if (!handoff) return null;
  const [existing] = await db.select().from(trials).where(and(eq(trials.contactId, contactId), inArray(trials.status, [...TRIAL_LIVE, "GUIADA"]))).limit(1);
  if (existing) return existing;
  const [diag] = await db.select().from(diagnoses).where(eq(diagnoses.contactId, contactId)).orderBy(desc(diagnoses.createdAt)).limit(1);
  if (!diag) return null; // el diagnóstico es obligatorio: D1 le pide completarlo

  const rules = await getTrialRules();
  const [acc] = contact.accountId ? await db.select().from(accounts).where(eq(accounts.id, contact.accountId)) : [];
  const since = new Date(Date.now() - rules.cooldownDays * DAY);
  const domain = domainOf(contact.email);
  const recent = await db.select({ id: trials.id }).from(trials).innerJoin(contacts, eq(contacts.id, trials.contactId))
    .where(and(gte(trials.createdAt, since), ne(trials.contactId, contactId), inArray(trials.status, ["PROVISIONADA", "ACTIVA", "POR_VENCER", "VENCIDA", "CONVERTIDA", "CERRADA"]),
      contact.accountId ? sql`(${contacts.accountId} = ${contact.accountId} OR split_part(${contacts.email}, '@', 2) = ${domain})` : sql`split_part(${contacts.email}, '@', 2) = ${domain}`));
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(trials).where(and(gte(trials.provisionedAt, new Date(Date.now() - DAY))));

  const [terms] = await db.select({ v: sql<string | null>`${events.data}->>'demoTermsVersion'` }).from(events)
    .where(and(eq(events.contactId, contactId), eq(events.type, "DEMO_REQUESTED"), sql`${events.data}->>'demoTermsVersion' is not null`)).limit(1);
  const ev = evaluateTrial({
    email: contact.email, emailVerified: Boolean(contact.emailVerifiedAt), freeEmail: contact.freeEmail, companyType: contact.companyType,
    icpValid: contact.icpValid, leadScore: contact.leadScore, scoreFit: contact.scoreFit, answers: diag.answers,
    maturity: diag.maturity.map((m) => ({ blockId: m.blockId, ratio: m.ratio })), accountScore: acc?.accountScore ?? null, accountTier: acc?.tier ?? null,
    recentTrialsSameDomainOrAccount: contact.freeEmail ? 0 : recent.length, trialsLast24h: n, demoTermsAccepted: Boolean(terms?.v),
  }, rules);

  const [trial] = await db.insert(trials).values({
    trialRef: newRef(), contactId, handoffId: handoff.id, accountId: contact.accountId, decision: ev.decision, reasons: ev.reasons, profile: ev.profile,
    focusBlocks: ev.focusBlocks, durationDays: ev.durationDays, status: ev.automatic ? "APROBADA" : "EN_REVISION", leadScoreAtDecision: contact.leadScore,
  }).onConflictDoNothing().returning();
  if (!trial) return null;
  await recordEvent({ contactId, accountId: contact.accountId, type: "TRIAL_EVALUATED", source: "engine", dedupeKey: `trial_eval:${trial.id}`, data: { decision: ev.decision, reasons: ev.reasons, profile: ev.profile } });

  if (ev.automatic && terraLinkConfigured()) return provisionTrial(trial.id);
  if (ev.automatic) {
    // Sin conexión con Terra Link la aprobación automática espera: el equipo la ve en la cola.
    await db.update(trials).set({ status: "EN_REVISION", reasons: [...ev.reasons, "Terra Link no configurado: otorgar a mano"] }).where(eq(trials.id, trial.id));
  }
  await notifyReview(contact, trial.id, ev.decision, ev.reasons, handoff.ownerId);
  return (await db.select().from(trials).where(eq(trials.id, trial.id)))[0];
}

async function notifyReview(contact: Contact, trialId: string, decision: string, reasons: string[], ownerId: string | null) {
  await notify({
    kind: "demo", title: `${decision === "ABM" ? "Demo ABM: un clic" : "Demo en revisión"} · ${contact.company ?? contact.email}`,
    body: `${contact.firstName} ${contact.lastName} · ${reasons.join(" · ")}`, href: `/demos/autoservicio?abrir=${trialId}`, userIds: ownerId ? [ownerId] : undefined, dedupeKey: `trial_review:${trialId}`, email: true,
  });
}

/** Crea la demo en Terra Link y envía T0 con el enlace de acceso (que no se guarda). */
export async function provisionTrial(trialId: string, opts: { durationDays?: 3 | 5; userId?: string | null } = {}): Promise<Trial> {
  const [t] = await db.select().from(trials).where(eq(trials.id, trialId));
  if (!t) throw new Error("demo inexistente");
  if (!["APROBADA", "EN_REVISION", "ERROR_PROVISION"].includes(t.status)) return t;
  if (!t.profile) throw new Error("La demo no tiene perfil de autoservicio: ofrezca una demo guiada.");
  const [contact] = await db.select().from(contacts).where(eq(contacts.id, t.contactId));
  const days = opts.durationDays ?? ((t.durationDays === 3 ? 3 : 5) as 3 | 5);
  await db.update(trials).set({ status: "APROBADA", durationDays: days, decidedById: opts.userId ?? t.decidedById, attempts: t.attempts + 1 }).where(eq(trials.id, trialId));
  try {
    let r = await terraLink.provision({
      trial_ref: t.trialRef, company: contact.company ?? contact.email, contact: { email: contact.email, first_name: contact.firstName, last_name: contact.lastName },
      profile: t.profile as TrialProfile, duration_days: days, focus_blocks: t.focusBlocks.length ? t.focusBlocks : undefined,
    });
    // Repetición idempotente sin enlace (p. ej. se cayó la respuesta): se reemite uno nuevo para poder enviar T0.
    if (!r.invitation_link && !t.sent.t0) r = { ...r, ...(await terraLink.reissue(t.trialRef)) };
    const expiresAt = new Date(r.expires_at);
    await db.update(trials).set({ status: "PROVISIONADA", tlOrganizationId: r.organization_id, expiresAt, provisionedAt: new Date(), error: null }).where(eq(trials.id, trialId));
    await recordEvent({ contactId: contact.id, accountId: contact.accountId, type: "TRIAL_GRANTED", source: "engine", dedupeKey: `trial_granted:${trialId}`, data: { trialRef: t.trialRef, days, decision: t.decision } });
    // Usuario = su correo; la contraseña la crea la persona con el enlace (no se envían contraseñas por correo).
    if (r.invitation_link) await sendStep(trialId, "t0", { enlace_acceso: r.invitation_link, url_ingreso: `${new URL(r.invitation_link).origin}/` }, [r.invitation_link]);
    const [owner] = t.handoffId ? await db.select({ id: users.id, email: users.email }).from(handoffs).innerJoin(users, eq(users.id, handoffs.ownerId)).where(eq(handoffs.id, t.handoffId)) : [];
    if (owner) await sendInternal(owner.email, "int_demo", { ...(await internalVars(trialId)), novedad: `Demo otorgada (${t.decision}, ${days} días). Se envió el acceso.` });
  } catch (e) {
    const msg = e instanceof TerraLinkError ? `${e.code}: ${e.message}` : e instanceof Error ? e.message : String(e);
    await db.update(trials).set({ status: "ERROR_PROVISION", error: msg.slice(0, 500) }).where(eq(trials.id, trialId));
    await notify({ kind: "demo", title: `Error al otorgar la demo · ${contact.company ?? contact.email}`, body: msg, href: `/demos/autoservicio?abrir=${trialId}`, dedupeKey: `trial_error:${trialId}:${t.attempts + 1}` });
  }
  return (await db.select().from(trials).where(eq(trials.id, trialId)))[0];
}

export async function rejectTrial(trialId: string, reason: string, userId: string) {
  await db.update(trials).set({ status: "RECHAZADA", rejectReason: reason, decidedById: userId, closedAt: new Date() }).where(and(eq(trials.id, trialId), inArray(trials.status, ["EN_REVISION", "ERROR_PROVISION", "APROBADA"])));
}

export async function offerGuided(trialId: string, userId: string) {
  await db.update(trials).set({ status: "GUIADA", decidedById: userId, closedAt: new Date() }).where(and(eq(trials.id, trialId), inArray(trials.status, ["EN_REVISION", "ERROR_PROVISION", "APROBADA"])));
}

export async function extendTrial(trialId: string, days: number, userId: string | null) {
  const [t] = await db.select().from(trials).where(eq(trials.id, trialId));
  if (!t) throw new Error("demo inexistente");
  const r = await terraLink.extend(t.trialRef, days);
  await db.update(trials).set({ expiresAt: new Date(r.expires_at), extensions: t.extensions + 1, status: t.status === "VENCIDA" || t.status === "POR_VENCER" ? (t.startedAt ? "ACTIVA" : "PROVISIONADA") : t.status, decidedById: userId ?? t.decidedById }).where(eq(trials.id, trialId));
}

async function internalVars(trialId: string) {
  const [t] = await db.select().from(trials).where(eq(trials.id, trialId));
  const [c] = await db.select().from(contacts).where(eq(contacts.id, t.contactId));
  return {
    empresa: c.company ?? c.email, nombre: c.firstName, apellido: c.lastName, perfil: t.profile ? PROFILE_LABEL[t.profile as TrialProfile] : "—",
    decision: t.decision, estado: TRIAL_STATUS_LABEL[t.status] ?? t.status, vence: t.expiresAt ? fmtDate(t.expiresAt, true) : "—",
    dias_activos: t.activeDays, hitos: t.milestones.map((m) => MILESTONE_LABEL[m] ?? m).join(", ") || "ninguno", lead_score: c.leadScore, url_crm: `/demos/autoservicio?abrir=${t.id}`,
  };
}

/** Envía un paso de la serie WF-04T una sola vez por demo. */
async function sendStep(trialId: string, step: string, vars: Record<string, string> = {}, redact: string[] = []) {
  const [t] = await db.select().from(trials).where(eq(trials.id, trialId));
  if (!t || t.sent[step]) return;
  const [c] = await db.select().from(contacts).where(eq(contacts.id, t.contactId));
  const general = await getSetting("general");
  const profile = t.profile as TrialProfile | null;
  const keyByStep: Record<string, string> = { t0: "t0_demo_acceso", t1: t.startedAt ? "t1_demo_recorrido" : "t1_demo_recordatorio", t2: "t2_demo_caso", t3: "t3_demo_vence", t4: "t4_demo_fin" };
  const res = await sendTemplateToContact(c, keyByStep[step], {
    workflow: "WF-04T", track: step !== "t0", redact,
    vars: {
      duracion: String(t.durationDays ?? ""), fecha_fin: t.expiresAt ? fmtLongDate(t.expiresAt) : "", perfil: profile ? PROFILE_LABEL[profile] : "",
      recorrido: profile ? RECORRIDO[profile] : "", bloque_enfoque: t.focusBlocks.map((b) => BLOCK_LABEL[b] ?? b).join(" y ") || "el que prefiera",
      hitos: t.milestones.map((m) => MILESTONE_LABEL[m] ?? m).join(", ") || "aún no registramos actividad", dias_activos: String(t.activeDays),
      url_condiciones: `${general.siteUrl.replace(/\/$/, "")}/condiciones-demo`, url_extension: `${env.publicUrl}/demo-extension?t=${encodeURIComponent(trialExtensionToken(t.id))}`, ...vars,
    },
  });
  if (res.status === "SENT" || res.status === "OUTBOX" || res.status === "SKIPPED") {
    await db.update(trials).set({ sent: sql`${trials.sent} || ${JSON.stringify({ [step]: `${res.status}:${new Date().toISOString()}` })}::jsonb` }).where(eq(trials.id, trialId));
  }
}

// ---------------------------------------------------------------- eventos de Terra Link

export type TrialEventPayload = { trial_ref: string; event: string; milestone?: string | null; at?: string; expires_at?: string; active_days?: number; status?: string };
const EVENTS = ["TRIAL_GRANTED", "TRIAL_STARTED", "TRIAL_ACTIVE_DAY", "TRIAL_MILESTONE", "TRIAL_EXTENDED", "TRIAL_EXPIRED", "TRIAL_SUSPENDED", "TRIAL_REACTIVATED", "TRIAL_PURGED"];

/** Aplica un evento agregado de Terra Link: estado, uso y puntaje (topes de MKT-16 §6). Idempotente por evento. */
export async function ingestTrialEvent(p: TrialEventPayload): Promise<{ ok: boolean; error?: string }> {
  if (!p || typeof p.trial_ref !== "string" || !EVENTS.includes(p.event)) return { ok: false, error: "evento inválido" };
  const [t] = await db.select().from(trials).where(eq(trials.trialRef, p.trial_ref));
  if (!t) return { ok: false, error: "demo desconocida" };
  const at = p.at ? new Date(p.at) : new Date();
  const patch: Partial<Trial> = { lastEventAt: at };
  if (p.expires_at) patch.expiresAt = new Date(p.expires_at);
  // TRIAL_GRANTED ya lo registra el CRM al otorgar: misma clave para no duplicarlo.
  // Extensión, suspensión y reactivación pueden repetirse: la clave incluye el momento para no descartar la segunda.
  const repeatable = ["TRIAL_EXTENDED", "TRIAL_SUSPENDED", "TRIAL_REACTIVATED"].includes(p.event) ? at.toISOString() : "";
  const dedupe = p.event === "TRIAL_GRANTED" ? `trial_granted:${t.id}` : `tl:${t.trialRef}:${p.event}:${p.milestone ?? ""}:${p.event === "TRIAL_ACTIVE_DAY" ? at.toISOString().slice(0, 10) : repeatable}`;
  switch (p.event) {
    case "TRIAL_STARTED":
      patch.startedAt = t.startedAt ?? at;
      if (["PROVISIONADA", "APROBADA"].includes(t.status)) patch.status = "ACTIVA";
      break;
    case "TRIAL_ACTIVE_DAY":
      patch.activeDays = typeof p.active_days === "number" ? Math.max(t.activeDays, p.active_days) : t.activeDays + 1;
      break;
    case "TRIAL_MILESTONE":
      if (p.milestone && !t.milestones.includes(p.milestone)) patch.milestones = [...t.milestones, p.milestone];
      break;
    case "TRIAL_EXTENDED":
      // Extendida desde la plataforma (súper administrador): el CRM no la contó. Si la pidió el CRM, el vencimiento ya coincide.
      if (patch.expiresAt && (!t.expiresAt || patch.expiresAt.getTime() > t.expiresAt.getTime() + 60_000)) {
        patch.extensions = t.extensions + 1;
        if (t.status === "VENCIDA" || t.status === "POR_VENCER") patch.status = t.startedAt ? "ACTIVA" : "PROVISIONADA";
      }
      break;
    case "TRIAL_EXPIRED":
      patch.status = "VENCIDA";
      break;
    case "TRIAL_REACTIVATED":
      patch.error = null;
      break;
    case "TRIAL_SUSPENDED":
      patch.error = "Suspendida en Terra Link";
      break;
    case "TRIAL_PURGED":
      patch.status = t.status === "CONVERTIDA" ? "CONVERTIDA" : "CERRADA";
      patch.closedAt = at;
      break;
  }
  await db.update(trials).set(patch).where(eq(trials.id, t.id));
  const ev = await recordEvent({ contactId: t.contactId, accountId: t.accountId, type: p.event, source: "system", at, dedupeKey: dedupe, key: p.milestone ?? (p.event === "TRIAL_ACTIVE_DAY" ? at.toISOString().slice(0, 10) : undefined), data: { trialRef: t.trialRef, milestone: p.milestone ?? null } });
  if (!ev.duplicate) await afterChange(t.contactId, { meaningful: ev.meaningful });
  if (p.event === "TRIAL_STARTED" && !ev.duplicate) {
    const [owner] = t.handoffId ? await db.select({ email: users.email }).from(handoffs).innerJoin(users, eq(users.id, handoffs.ownerId)).where(eq(handoffs.id, t.handoffId)) : [];
    if (owner) await sendInternal(owner.email, "int_demo", { ...(await internalVars(t.id)), novedad: "Primer ingreso a la demo." });
  }
  return { ok: true };
}

// ---------------------------------------------------------------- pasos programados (motor)

/** Serie WF-04T y reintentos. Se ejecuta en cada pasada del motor. */
export async function runTrialSteps(now = new Date()): Promise<Record<string, number>> {
  const out: Record<string, number> = { trialRetries: 0, trialEmails: 0, trialNoLogin: 0, trialReviewLate: 0 };
  // Revisión manual fuera de plazo (MKT-16 §4: decisión en horas hábiles): un aviso de escalamiento por solicitud,
  // a todo el equipo comercial y al superusuario, además del aviso inicial al responsable.
  {
    const general = await getSetting("general");
    const pending = await db.select({ t: trials, c: contacts }).from(trials).innerJoin(contacts, eq(contacts.id, trials.contactId)).where(eq(trials.status, "EN_REVISION"));
    for (const { t, c } of pending) {
      const h = businessHoursBetween(t.createdAt, now, general.businessStart, general.businessEnd);
      if (h <= general.slaBusinessHours) continue;
      const n = await notify({
        kind: "demo", title: `Demo en revisión fuera de plazo · ${c.company ?? c.email}`,
        body: `Espera ${Math.floor(h)} h hábiles (plazo ${general.slaBusinessHours} h). ${t.reasons.join(" · ")}`,
        href: `/demos/autoservicio?abrir=${t.id}`, dedupeKey: `trial_review_late:${t.id}`, email: true,
      });
      if (n) out.trialReviewLate++;
    }
  }
  // Reintentos de provisión (máx. 3 intentos).
  if (terraLinkConfigured()) {
    const failed = await db.select({ id: trials.id }).from(trials).where(and(eq(trials.status, "ERROR_PROVISION"), sql`${trials.attempts} < 3`));
    for (const f of failed) { await provisionTrial(f.id); out.trialRetries++; }
  }
  const live = await db.select().from(trials).where(inArray(trials.status, ["PROVISIONADA", "ACTIVA", "POR_VENCER", "VENCIDA"]));
  for (const t of live) {
    if (!t.provisionedAt || !t.expiresAt) continue;
    const start = t.provisionedAt.getTime();
    const end = t.expiresAt.getTime();
    const before = Object.keys(t.sent).length;
    if (now.getTime() >= start + DAY) await sendStep(t.id, "t1");
    if (now.getTime() >= start + (end - start) / 2) await sendStep(t.id, "t2");
    if (now.getTime() >= end - DAY && now.getTime() < end) {
      await sendStep(t.id, "t3");
      if (t.status === "ACTIVA" || t.status === "PROVISIONADA") await db.update(trials).set({ status: "POR_VENCER" }).where(eq(trials.id, t.id));
    }
    if (now.getTime() >= end) {
      await sendStep(t.id, "t4");
      if (t.status !== "VENCIDA") await db.update(trials).set({ status: "VENCIDA" }).where(eq(trials.id, t.id));
    }
    // Sin ingreso a las 48 h: aviso interno una vez.
    if (!t.startedAt && now.getTime() >= start + 2 * DAY && !t.sent.int_sin_ingreso) {
      const [owner] = t.handoffId ? await db.select({ email: users.email }).from(handoffs).innerJoin(users, eq(users.id, handoffs.ownerId)).where(eq(handoffs.id, t.handoffId)) : [];
      if (owner) await sendInternal(owner.email, "int_demo", { ...(await internalVars(t.id)), novedad: "Sin ingreso a las 48 horas de otorgada. Conviene llamar." });
      await db.update(trials).set({ sent: sql`${trials.sent} || ${JSON.stringify({ int_sin_ingreso: now.toISOString() })}::jsonb` }).where(eq(trials.id, t.id));
      out.trialNoLogin++;
    }
    const [after] = await db.select({ sent: trials.sent }).from(trials).where(eq(trials.id, t.id));
    out.trialEmails += Object.keys(after.sent).length - before;
  }
  return out;
}

// ---------------------------------------------------------------- extensión pedida por el prospecto

/** Enlace personal para pedir más días (T3/T4). Firmado con CRM_INGEST_SECRET; solo identifica la demo. */
export function trialExtensionToken(trialId: string) {
  return `${trialId}.${createHmac("sha256", env.ingestSecret).update(`trial-ext.${trialId}`).digest("base64url").slice(0, 32)}`;
}
export function readTrialExtensionToken(token: string | null | undefined): string | null {
  if (!token || !env.ingestSecret) return null;
  const i = token.lastIndexOf(".");
  if (i < 1) return null;
  const a = Buffer.from(trialExtensionToken(token.slice(0, i)));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b) ? token.slice(0, i) : null;
}

/**
 * La persona pide más días desde el correo (MKT-16 §6: +6 comercial, intención). Si aún no se extendió y Terra Link
 * está configurado, se extiende 2 días al instante; si no, avisa al responsable para que decida.
 */
export async function requestExtension(trialId: string): Promise<{ status: "EXTENDED" | "REQUESTED" | "CLOSED"; expiresAt?: Date | null }> {
  const [t] = await db.select().from(trials).where(eq(trials.id, trialId));
  if (!t || !["PROVISIONADA", "ACTIVA", "POR_VENCER", "VENCIDA"].includes(t.status)) return { status: "CLOSED" };
  const [c] = await db.select().from(contacts).where(eq(contacts.id, t.contactId));
  const ev = await recordEvent({ contactId: c.id, accountId: c.accountId, type: "TRIAL_EXTENSION_REQUESTED", source: "site", dedupeKey: `trial_ext_req:${t.id}`, data: { trialRef: t.trialRef } });
  if (!ev.duplicate) await afterChange(c.id, { meaningful: true });
  let status: "EXTENDED" | "REQUESTED" = "REQUESTED";
  // Una extensión automática como máximo (igual que DEMO_MAX_EXTENSIONS de Terra Link); más días, solo el comercial.
  if (t.extensions < 1 && terraLinkConfigured()) {
    try { await extendTrial(t.id, 2, null); status = "EXTENDED"; } catch { status = "REQUESTED"; }
  }
  const [after] = await db.select().from(trials).where(eq(trials.id, t.id));
  const [owner] = t.handoffId ? await db.select({ id: users.id, email: users.email }).from(handoffs).innerJoin(users, eq(users.id, handoffs.ownerId)).where(eq(handoffs.id, t.handoffId)) : [];
  if (!ev.duplicate) {
    await notify({ kind: "demo", title: `${status === "EXTENDED" ? "Demo extendida 2 días a pedido" : "Pide extender su demo"} · ${c.company ?? c.email}`, body: `${c.firstName} ${c.lastName} pidió más días. ${status === "EXTENDED" ? "Se extendió automáticamente (única vez)." : "Decida desde la cola de demos."} Buen momento para llamar.`, href: `/demos/autoservicio?abrir=${t.id}`, userIds: owner ? [owner.id] : undefined, dedupeKey: `trial_ext:${t.id}`, email: true });
  }
  return { status, expiresAt: after.expiresAt };
}

export function crmTrialUrl(trialId: string) {
  return `${env.publicUrl}/demos/autoservicio?abrir=${trialId}`;
}
