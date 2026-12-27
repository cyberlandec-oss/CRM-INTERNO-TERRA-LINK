"use server";
import { WA_MAX_BYTES, importWhatsappChat, setWhatsappContactAuthor } from "@/lib/whatsapp/import";
import { CHANNELS } from "@/lib/origin";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { contacts, dataRequests, enrollments, opportunities, users, type BuyingRole } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { associateAccount, recomputeAccount } from "@/lib/engine/accounts";
import { recordEvent } from "@/lib/engine/events";
import { createHandoff, logActivity } from "@/lib/engine/handoff";
import { applyPreference } from "@/lib/engine/ingest";
import { afterChange } from "@/lib/engine/lifecycle";
import { sendTemplateToContact } from "@/lib/engine/mailer";
import { syncWorkflows } from "@/lib/engine/workflows";
import { BUYING_ROLE_LABEL, COMPANY_TYPES, MARKETS, SEGMENT_BY_COMPANY_TYPE, TRACEABILITY_STATUS } from "@/lib/options";
import { parseLocalDateTime } from "@/lib/time/business";
import { audit } from "@/lib/util/audit";
import { back, bool, int, opt, s } from "@/lib/util/form";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FREE_EMAIL = /@(gmail|hotmail|outlook|yahoo|live|icloud|protonmail)\./i;
const path = (id: string) => `/contactos/${id}`;

export async function createContactAction(fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const email = s(fd, "email", 254).toLowerCase();
  if (!EMAIL.test(email)) back("/contactos/nuevo", { error: "Correo inválido." });
  const [dupe] = await db.select({ id: contacts.id }).from(contacts).where(eq(contacts.email, email));
  if (dupe) back(path(dupe.id), { error: "Ese correo ya existe: se abrió su ficha." });
  const companyType = s(fd, "companyType");
  const freeEmail = FREE_EMAIL.test(email);
  const accountId = opt(fd, "accountId");
  const account = accountId ? { id: accountId } : (await associateAccount({ email, freeEmail, company: s(fd, "company"), companyType })).account;
  const source = s(fd, "source") || "manual";
  const [c] = await db
    .insert(contacts)
    .values({
      email,
      firstName: s(fd, "firstName", 80),
      lastName: s(fd, "lastName", 80),
      company: s(fd, "company", 200),
      jobTitle: opt(fd, "jobTitle", 120),
      phone: opt(fd, "phone", 40),
      companyType: companyType || null,
      market: opt(fd, "market"),
      traceabilityStatus: opt(fd, "traceabilityStatus"),
      segment: SEGMENT_BY_COMPANY_TYPE[companyType] ?? null,
      freeEmail,
      source,
      buyingRole: (opt(fd, "buyingRole") as BuyingRole | null) ?? null,
      accountId: account?.id ?? null,
      ownerId: user.id,
      // Carga manual: sin opt-in de marketing salvo que la persona lo haya dado por escrito (se registra quién lo marcó)
      marketingOptIn: bool(fd, "optIn"),
      marketingOptInAt: bool(fd, "optIn") ? new Date() : null,
      consentAt: bool(fd, "optIn") ? new Date() : null,
    })
    .returning();
  await recordEvent({ contactId: c.id, accountId: c.accountId, type: "CONTACT_CREATED", source: "user", userId: user.id, data: { via: "manual", source } });
  await audit("contact.create", { userId: user.id, entityType: "contact", entityId: c.id, detail: { source, optIn: c.marketingOptIn } });
  await afterChange(c.id);
  back(path(c.id), { ok: "Contacto creado." });
}

export async function updateContactAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const companyType = s(fd, "companyType");
  const role = opt(fd, "buyingRole");
  const patch = {
    firstName: s(fd, "firstName", 80),
    lastName: s(fd, "lastName", 80),
    company: s(fd, "company", 200),
    jobTitle: opt(fd, "jobTitle", 120),
    phone: opt(fd, "phone", 40),
    companyType: COMPANY_TYPES.some((t) => t.value === companyType) ? companyType : null,
    market: MARKETS.some((t) => t.value === s(fd, "market")) ? s(fd, "market") : null,
    traceabilityStatus: TRACEABILITY_STATUS.some((t) => t.value === s(fd, "traceabilityStatus")) ? s(fd, "traceabilityStatus") : null,
    segment: opt(fd, "segment"),
    buyingRole: role && role in BUYING_ROLE_LABEL ? (role as BuyingRole) : null,
    contactEngagement: opt(fd, "contactEngagement"),
    ownerId: opt(fd, "ownerId"),
    accountId: opt(fd, "accountId"),
    isTest: bool(fd, "isTest"),
  };
  const [before] = await db.select({ accountId: contacts.accountId }).from(contacts).where(eq(contacts.id, id));
  await db.update(contacts).set(patch).where(eq(contacts.id, id));
  await audit("contact.update", { userId: user.id, entityType: "contact", entityId: id });
  await afterChange(id);
  if (before?.accountId && before.accountId !== patch.accountId) await recomputeAccount(before.accountId);
  back(path(id), { ok: "Datos actualizados y puntaje recalculado." });
}

export async function addActivityAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const at = parseLocalDateTime(s(fd, "at")) ?? new Date();
  await logActivity({ contactId: id, type: s(fd, "type") || "nota", outcome: opt(fd, "outcome"), body: opt(fd, "body", 4000), userId: user.id, at });
  if (s(fd, "outcome") === "intencion") {
    const [c] = await db.select().from(contacts).where(eq(contacts.id, id));
    await afterChange(id, { meaningful: true });
    await createHandoff(c, s(fd, "type") === "whatsapp" ? "whatsapp" : s(fd, "type") === "correo" ? "respuesta_correo" : "intencion_comercial", { sendConfirmation: false, userId: user.id });
  }
  await afterChange(id);
  back(path(id), { ok: "Actividad registrada." });
}

export async function emailReplyAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const intent = bool(fd, "intent");
  await recordEvent({ contactId: id, type: "EMAIL_REPLIED", source: "user", userId: user.id, data: { note: opt(fd, "note", 1000), intent } });
  if (intent) await recordEvent({ contactId: id, type: "COMMERCIAL_INTENT_DETECTED", source: "user", userId: user.id, data: { via: "respuesta_correo" } });
  const c = await afterChange(id, { meaningful: true });
  if (intent && c) await createHandoff(c, "respuesta_correo", { sendConfirmation: false });
  back(path(id), { ok: intent ? "Respuesta con intención registrada: pasa a WF-04." : "Respuesta registrada." });
}

export async function manualDemoAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const via = s(fd, "via") || "whatsapp";
  await recordEvent({ contactId: id, type: "DEMO_REQUESTED", source: "user", userId: user.id, data: { via } });
  const c = await afterChange(id, { meaningful: true });
  if (c) {
    const { handoff } = await createHandoff(c, via === "whatsapp" ? "whatsapp" : "manual", { sendConfirmation: bool(fd, "sendD1") });
    await syncWorkflows(id);
    redirect(`/demos/${handoff.id}?ok=${encodeURIComponent("Demo solicitada registrada. Siguiente paso: primer contacto.")}`);
  }
  back(path(id), { ok: "Registrado." });
}

export async function preferenceAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const choice = s(fd, "choice") as "todo" | "solo_recursos" | "baja";
  if (!["todo", "solo_recursos", "baja"].includes(choice)) back(path(id), { error: "Opción inválida." });
  const [c] = await db.select().from(contacts).where(eq(contacts.id, id));
  if (choice === "todo" && !bool(fd, "confirmConsent")) back(path(id), { error: "Para volver a enviar marketing confirme que la persona lo pidió expresamente." });
  await applyPreference(c, choice, "user", user.id);
  await audit("contact.preference", { userId: user.id, entityType: "contact", entityId: id, detail: { choice } });
  back(path(id), { ok: choice === "baja" ? "Contacto suprimido: no recibirá marketing." : "Preferencia actualizada." });
}

export async function markBouncedAction(id: string) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  await db.update(contacts).set({ bounced: true }).where(eq(contacts.id, id));
  await audit("contact.bounced", { userId: user.id, entityType: "contact", entityId: id });
  await syncWorkflows(id);
  back(path(id), { ok: "Marcado como rebote: no se le enviarán más correos." });
}

export async function workflowAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING"]);
  const op = s(fd, "op");
  const enrollmentId = s(fd, "enrollmentId");
  if (op === "pausar") await db.update(enrollments).set({ status: "PAUSED", pausedAt: new Date() }).where(eq(enrollments.id, enrollmentId));
  if (op === "reanudar") await db.update(enrollments).set({ status: "ACTIVE", pausedAt: null, nextRunAt: new Date() }).where(eq(enrollments.id, enrollmentId));
  if (op === "salir") await db.update(enrollments).set({ status: "EXITED", endedAt: new Date(), exitReason: "manual" }).where(eq(enrollments.id, enrollmentId));
  await audit(`workflow.${op}`, { userId: user.id, entityType: "contact", entityId: id, detail: { enrollmentId } });
  if (op === "reanudar") await syncWorkflows(id);
  back(path(id), { ok: "Workflow actualizado." });
}

export async function adjustScoreAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING"]);
  const engagement = int(fd, "engagement") ?? 0;
  const commercial = int(fd, "commercial") ?? 0;
  const reason = s(fd, "reason", 500);
  if (!reason) back(path(id), { error: "Indique el motivo del ajuste (queda en la auditoría)." });
  if (Math.abs(engagement) > 20 || Math.abs(commercial) > 20) back(path(id), { error: "Ajuste máximo ±20 puntos por vez." });
  await recordEvent({ contactId: id, type: "SCORE_ADJUSTED", source: "user", userId: user.id, manualPoints: { engagement, commercial }, data: { reason } });
  await audit("contact.score_adjusted", { userId: user.id, entityType: "contact", entityId: id, detail: { engagement, commercial, reason } });
  await afterChange(id);
  back(path(id), { ok: "Puntaje ajustado." });
}

export async function createOpportunityAction(id: string, fd: FormData) {
  const user = await requireUser(["COMERCIAL"]);
  const [c] = await db.select().from(contacts).where(eq(contacts.id, id));
  const nextStepAt = parseLocalDateTime(`${s(fd, "nextStepAt")}T09:00`);
  if (!s(fd, "nextStep") || !nextStepAt) back(path(id), { error: "Una oportunidad exige un siguiente paso con fecha (MKT-06 §1)." });
  const expectedCloseAt = s(fd, "expectedCloseAt") ? parseLocalDateTime(`${s(fd, "expectedCloseAt")}T12:00`) : null;
  if ((int(fd, "amountUsd") ?? 0) > 0 && !expectedCloseAt) back(path(id), { error: "Con un valor estimado, indique también la fecha probable de cierre para proyectar ventas." });
  const probability = s(fd, "probability") === "" ? null : Math.min(100, Math.max(0, Math.round(Number(s(fd, "probability"))) || 0));
  const [o] = await db
    .insert(opportunities)
    .values({ name: s(fd, "name") || `${c.company ?? c.email} · ${s(fd, "plan") || "Terra Link"}`, accountId: c.accountId, contactId: c.id, plan: opt(fd, "plan"), amountUsd: int(fd, "amountUsd"), expectedCloseAt, probability, nextStep: s(fd, "nextStep"), nextStepAt: nextStepAt!, source: c.source === "abm" ? "abm" : "inbound", ownerId: user.id })
    .returning();
  await recordEvent({ contactId: c.id, accountId: c.accountId, type: "OPPORTUNITY_CREATED", source: "user", userId: user.id, data: { opportunityId: o.id, plan: o.plan, amountUsd: o.amountUsd, expectedCloseAt: o.expectedCloseAt?.toISOString() ?? null } });
  await db.update(contacts).set({ lifecycle: "OPPORTUNITY" }).where(eq(contacts.id, c.id));
  await audit("opportunity.create", { userId: user.id, entityType: "opportunity", entityId: o.id });
  await afterChange(c.id);
  redirect(`/oportunidades?abrir=${o.id}&ok=${encodeURIComponent("Oportunidad creada.")}`);
}

/** Derecho de eliminación (LOPDP): borra el contacto y su historial. Solo superusuario; queda en la auditoría. */
export async function deleteContactAction(id: string, fd: FormData) {
  const user = await requireUser(["SUPERADMIN"]);
  if (s(fd, "confirm") !== "ELIMINAR") back(path(id), { error: "Escriba ELIMINAR para confirmar." });
  const [c] = await db.select().from(contacts).where(eq(contacts.id, id));
  if (!c) back("/contactos", { error: "Contacto inexistente." });
  await db.insert(dataRequests).values({ email: c.email.replace(/^(.).*(@.*)$/, "$1***$2"), kind: "eliminacion", status: "RESPONDIDA", respondedAt: new Date(), notes: `Eliminado por ${user.email}. ${s(fd, "reason", 500)}` });
  await db.delete(contacts).where(eq(contacts.id, id));
  await audit("contact.delete", { userId: user.id, entityType: "contact", entityId: id, detail: { reason: s(fd, "reason", 500) } });
  if (c.accountId) await recomputeAccount(c.accountId);
  back("/contactos", { ok: "Contacto y su historial eliminados." });
}

export async function sendManualEmailAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const key = s(fd, "template");
  const res = await sendTemplateToContact(id, key, {
    userId: user.id,
    override: { subject: s(fd, "subject", 300), body: s(fd, "body", 20000), ctaLabel: opt(fd, "ctaLabel", 120), ctaUrl: opt(fd, "ctaUrl", 600) },
  });
  if (res.status === "SKIPPED" || res.status === "FAILED") back(`${path(id)}/correo?plantilla=${key}`, { error: `No se envió: ${res.reason}` });
  await audit("email.manual", { userId: user.id, entityType: "contact", entityId: id, detail: { template: key, status: res.status } });
  back(path(id), { ok: res.status === "OUTBOX" ? "Correo generado en modo prueba (Correos → Bandeja)." : "Correo enviado." });
}

export async function assignOwnerAction(id: string, fd: FormData) {
  const user = await requireUser(["COMERCIAL", "MARKETING"]);
  const ownerId = opt(fd, "ownerId");
  if (ownerId) {
    const [u] = await db.select({ id: users.id }).from(users).where(eq(users.id, ownerId));
    if (!u) back(path(id), { error: "Usuario inexistente." });
  }
  await db.update(contacts).set({ ownerId }).where(eq(contacts.id, id));
  await audit("contact.assign", { userId: user.id, entityType: "contact", entityId: id, detail: { ownerId } });
  back(path(id), { ok: "Responsable asignado." });
}

/** Canal de origen fijado a mano (entrega 7): p. ej. llegó por WhatsApp o por recomendación. Vacío = se deduce. */
export async function setOriginChannelAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const v = s(fd, "originChannel");
  if (v && !CHANNELS.some((c) => c.value === v)) back(path(id), { error: "Canal inválido." });
  await db.update(contacts).set({ originChannel: v || null }).where(eq(contacts.id, id));
  await audit("contact.origin_channel", { userId: user.id, entityType: "contact", entityId: id, detail: { originChannel: v || null } });
  back(path(id), { ok: "Canal de origen guardado." });
}

/** Importa el chat exportado de WhatsApp a la ficha (entrega 9). Solo .txt, hasta 2 MB. */
export async function importWhatsappAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const file = fd.get("chat");
  if (!(file instanceof File) || !file.size) back(path(id), { error: "Elija el archivo .txt del chat exportado." });
  const f = file as File;
  if (f.size > WA_MAX_BYTES) back(path(id), { error: "El archivo supera 2 MB. Exporte el chat «sin archivos»." });
  if (!/\.txt$/i.test(f.name) && f.type !== "text/plain") back(path(id), { error: "Use el .txt del chat (si recibió un .zip, ábralo y suba el .txt)." });
  const res = await importWhatsappChat(id, await f.text(), user.id, s(fd, "alias", 80) || null);
  if (!res.ok) back(path(id), { error: res.error });
  await audit("whatsapp.import", { userId: user.id, entityType: "contact", entityId: id, detail: { total: res.total, inserted: res.inserted } });
  back(`${path(id)}#whatsapp`, { ok: `Chat importado: ${res.inserted} mensajes nuevos${res.duplicates ? `, ${res.duplicates} ya estaban` : ""}.${res.contactMatched ? "" : " No se reconoció al contacto entre los autores: indíquelo abajo."}` });
}

export async function whatsappAuthorAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  await setWhatsappContactAuthor(id, s(fd, "author", 80));
  await audit("whatsapp.author", { userId: user.id, entityType: "contact", entityId: id });
  back(`${path(id)}#whatsapp`, { ok: "Actualizado quién es el contacto en el chat." });
}
