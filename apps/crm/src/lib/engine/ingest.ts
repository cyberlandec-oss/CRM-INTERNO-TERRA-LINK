import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { accounts, contacts, diagnoses, type Contact, type Touch } from "@/db/schema";
import { PILOT_SUMMARY, recommendPlan } from "@/lib/diagnosis/plan";
import { computeDiagnosis, RECOMMENDATIONS, validateAnswers } from "@/lib/diagnosis/score";
import { COMPANY_TYPES, MARKETS, RESOURCES, SEGMENT_BY_COMPANY_TYPE, TRACEABILITY_STATUS } from "@/lib/options";
import { getSetting } from "@/lib/settings";
import { associateAccount } from "./accounts";
import { recordEvent } from "./events";
import { createHandoff } from "./handoff";
import { afterChange } from "./lifecycle";
import { sendTemplateToContact } from "./mailer";
import { syncWorkflows } from "./workflows";
import { considerTrial } from "@/lib/trial/engine";
import { markWelcomed, sendWelcome } from "./welcome";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FREE_EMAIL = /@(gmail|hotmail|outlook|yahoo|live|icloud|protonmail)\./i;
const has = (list: readonly { value: string }[], v: unknown) => list.some((o) => o.value === v);
const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export type LeadPayload = {
  requestId?: string;
  type: "demo" | "diagnosis" | "resource" | "contact";
  resourceId?: string;
  firstName: string;
  lastName: string;
  company: string;
  jobTitle: string;
  email: string;
  companyType: string;
  market: string;
  traceabilityStatus: string;
  message?: string;
  consent: boolean;
  consentAt?: string;
  privacyPolicyVersion?: string;
  marketingOptIn?: boolean;
  attribution?: { first_touch?: Touch; last_touch?: Touch } | null;
  receivedAt?: string;
  /** Versión de las condiciones de la demo aceptadas en el sitio (MKT-16). */
  demoTermsVersion?: string;
  /** Solo lo pone el CRM al confirmar el correo (verification.ts): el correo ya está verificado al ingresar. */
  emailVerified?: boolean;
};

/** Marca el correo como confirmado ANTES de evaluar la demo (MKT-16: un correo sin confirmar va a revisión). */
async function markVerified(contactId: string, verified: boolean | undefined) {
  if (!verified) return;
  await db.update(contacts).set({ emailVerifiedAt: new Date() }).where(and(eq(contacts.id, contactId), isNull(contacts.emailVerifiedAt)));
}

export type IngestResult = { ok: true; contactId: string; created: boolean } | { ok: false; error: string; fields?: Record<string, string> };

export function validateLeadPayload(p: Partial<LeadPayload>): Record<string, string> {
  const e: Record<string, string> = {};
  if (str(p.firstName).length < 2) e.firstName = "requerido";
  if (str(p.lastName).length < 2) e.lastName = "requerido";
  if (str(p.company).length < 2) e.company = "requerido";
  if (str(p.jobTitle).length < 2) e.jobTitle = "requerido";
  if (!EMAIL.test(str(p.email))) e.email = "inválido";
  if (!has(COMPANY_TYPES, p.companyType)) e.companyType = "inválido";
  if (!has(MARKETS, p.market)) e.market = "inválido";
  if (!has(TRACEABILITY_STATUS, p.traceabilityStatus)) e.traceabilityStatus = "inválido";
  if (p.consent !== true) e.consent = "requerido";
  if (!["demo", "diagnosis", "resource", "contact"].includes(String(p.type))) e.type = "inválido";
  if (p.type === "resource" && !(p.resourceId && RESOURCES[p.resourceId])) e.resourceId = "inválido";
  return e;
}

function cleanTouch(t: unknown): Touch | null {
  if (!t || typeof t !== "object") return null;
  const o = t as Record<string, unknown>;
  const utms: Record<string, string> = {};
  const raw = (o.utms ?? {}) as Record<string, unknown>;
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) if (typeof raw[k] === "string") utms[k] = (raw[k] as string).slice(0, 120).toLowerCase();
  return { utms, page: str(o.page, 300) || undefined, section: str(o.section, 80) || undefined, cta_id: str(o.cta_id, 120) || undefined, at: str(o.at, 40) || undefined };
}

/** WF-01: validar → deduplicar por email → contacto → cuenta → ICP → scoring inicial → segmentación → routing. */
async function upsertContact(p: LeadPayload, source: string): Promise<{ contact: Contact; created: boolean }> {
  const general = await getSetting("general");
  const email = str(p.email, 254).toLowerCase();
  const freeEmail = FREE_EMAIL.test(email);
  const now = new Date();
  const first = cleanTouch(p.attribution?.first_touch);
  const last = cleanTouch(p.attribution?.last_touch) ?? first;
  const isTest = general.testDomains.some((d) => email.endsWith(`@${d}`)) || /\+test@/i.test(email);

  const { account, created: accountCreated } = await associateAccount({ email, freeEmail, company: str(p.company), companyType: p.companyType });
  const [existing] = await db.select().from(contacts).where(eq(contacts.email, email));
  const base = {
    firstName: str(p.firstName, 80),
    lastName: str(p.lastName, 80),
    company: str(p.company),
    jobTitle: str(p.jobTitle, 120),
    companyType: p.companyType,
    market: p.market,
    traceabilityStatus: p.traceabilityStatus,
    segment: SEGMENT_BY_COMPANY_TYPE[p.companyType] ?? "exportador",
    freeEmail,
    accountId: account?.id ?? null,
    consentAt: p.consentAt ? new Date(p.consentAt) : now,
    privacyPolicyVersion: p.privacyPolicyVersion ?? null,
    lastTouch: last,
    lastConversionAt: now,
    lastUtmSource: last?.utms?.utm_source ?? null,
    lastUtmMedium: last?.utms?.utm_medium ?? null,
    lastUtmCampaign: last?.utms?.utm_campaign ?? null,
    lastUtmContent: last?.utms?.utm_content ?? null,
    lastCtaId: last?.cta_id ?? null,
  };

  let contact: Contact;
  let created = false;
  if (!existing) {
    [contact] = await db
      .insert(contacts)
      .values({
        ...base,
        email,
        isTest,
        source,
        marketingOptIn: p.marketingOptIn === true,
        marketingOptInAt: p.marketingOptIn ? now : null,
        firstTouch: first,
        firstConversionAt: now,
        firstUtmSource: first?.utms?.utm_source ?? null,
        firstUtmMedium: first?.utms?.utm_medium ?? null,
        firstUtmCampaign: first?.utms?.utm_campaign ?? null,
        firstUtmContent: first?.utms?.utm_content ?? null,
        firstResourceId: p.type === "resource" ? p.resourceId : null,
      })
      .onConflictDoNothing({ target: contacts.email })
      .returning();
    if (!contact) return upsertContact(p, source); // carrera: otro envío lo creó
    created = true;
    await recordEvent({ contactId: contact.id, accountId: contact.accountId, type: "CONTACT_CREATED", source: "site", dedupeKey: `created:${contact.id}` });
  } else {
    // Perfilado progresivo: el formulario más reciente actualiza el perfil; el opt-in se conserva hasta que se revoque.
    const optIn = existing.marketingOptIn || p.marketingOptIn === true;
    const resubscribe = p.marketingOptIn === true && existing.suppressed; // nuevo opt-in explícito tras una baja
    [contact] = await db
      .update(contacts)
      .set({
        ...base,
        marketingOptIn: optIn,
        marketingOptInAt: p.marketingOptIn && !existing.marketingOptIn ? now : existing.marketingOptInAt,
        ...(resubscribe ? { suppressed: false, suppressedAt: null, suppressedReason: null, contentPreference: "todo" } : {}),
        firstResourceId: existing.firstResourceId ?? (p.type === "resource" ? p.resourceId : null),
      })
      .where(eq(contacts.id, existing.id))
      .returning();
  }
  if (account && (accountCreated || existing?.accountId !== account.id)) {
    await recordEvent({ contactId: contact.id, accountId: account.id, type: "ACCOUNT_ASSOCIATED", source: "system", data: { account: account.name, created: accountCreated } });
  }
  return { contact, created };
}

export async function ingestLead(p: LeadPayload): Promise<IngestResult> {
  const errors = validateLeadPayload(p);
  if (Object.keys(errors).length) return { ok: false, error: "validation", fields: errors };
  const rid = p.requestId ?? crypto.randomUUID();
  const { contact, created } = await upsertContact(p, "inbound");
  const at = new Date();
  const form = await recordEvent({ contactId: contact.id, accountId: contact.accountId, type: "FORM_SUBMITTED", source: "site", dedupeKey: `${rid}:form`, data: { form: p.type, resourceId: p.resourceId, message: p.message ? str(p.message, 1000) : undefined, cta_id: contact.lastCtaId }, at });
  if (form.duplicate) return { ok: true, contactId: contact.id, created: false };

  if (p.type === "resource" && p.resourceId) {
    await recordEvent({ contactId: contact.id, accountId: contact.accountId, type: "CONTENT_DOWNLOADED", source: "site", key: p.resourceId, dedupeKey: `${rid}:download`, data: { resourceId: p.resourceId } });
  }
  if (p.type === "demo") {
    await recordEvent({ contactId: contact.id, accountId: contact.accountId, type: "DEMO_REQUESTED", source: "site", dedupeKey: `${rid}:demo`, data: { via: "formulario" } });
  }
  if (p.type === "contact") {
    await recordEvent({ contactId: contact.id, accountId: contact.accountId, type: "COMMERCIAL_INTENT_DETECTED", source: "site", dedupeKey: `${rid}:intent`, data: { via: "contacto" } });
  }

  const updated = await afterChange(contact.id, { meaningful: true });
  const c = updated ?? contact;

  // Correo confirmado: primero la bienvenida (una vez por contacto), luego lo propio de cada formulario.
  let welcomedNow = false;
  if (p.emailVerified && p.type !== "diagnosis") {
    await markVerified(c.id, true);
    const w = await sendWelcome(c, p.type, { resourceId: p.resourceId });
    welcomedNow = w?.status === "SENT" || w?.status === "OUTBOX";
  }

  // Acciones inmediatas por tipo de formulario
  if (p.type === "resource" && p.resourceId) {
    await sendTemplateToContact(c, "n00", { workflow: "WF-02", vars: { resource_id: p.resourceId } }); // entrega transaccional (con o sin opt-in)
  }
  if (p.type === "demo" || p.type === "contact") {
    await createHandoff(c, p.type === "demo" ? "demo" : "contacto");
    await syncWorkflows(c.id); // WF-04 pausa nurturing
  }
  // MKT-16: la demo de autoservicio exige el diagnóstico. Si ya lo tiene, se evalúa ahora; si no, se le invita a completarlo.
  if (p.type === "demo") {
    await markVerified(c.id, p.emailVerified);
    const trial = await considerTrial(c.id);
    const [diag] = await db.select({ id: diagnoses.id }).from(diagnoses).where(eq(diagnoses.contactId, c.id)).limit(1);
    // La bienvenida ya invita al diagnóstico: D1b solo si no salió en este mismo envío.
    if (!trial && !diag && !welcomedNow) await sendTemplateToContact(c, "d1_diagnostico", { workflow: "WF-04" });
  }
  return { ok: true, contactId: c.id, created };
}

export type DiagnosisPayload = { requestId?: string; contact: LeadPayload; answers: unknown };

export async function ingestDiagnosis(p: DiagnosisPayload): Promise<IngestResult & { result?: ReturnType<typeof computeDiagnosis> }> {
  const lead = { ...p.contact, type: "diagnosis" as const };
  const errors = validateLeadPayload(lead);
  if (Object.keys(errors).length) return { ok: false, error: "validation", fields: errors };
  const checked = validateAnswers(p.answers);
  if (!checked.ok) return { ok: false, error: "incomplete" };
  const rid = p.requestId ?? crypto.randomUUID();
  const { contact, created } = await upsertContact(lead, "inbound");
  const form = await recordEvent({ contactId: contact.id, accountId: contact.accountId, type: "FORM_SUBMITTED", source: "site", dedupeKey: `${rid}:form`, data: { form: "diagnosis" } });
  if (form.duplicate) return { ok: true, contactId: contact.id, created: false };

  // El CRM recalcula: nunca confía en puntajes enviados por el cliente
  const result = computeDiagnosis(checked.answers, lead.companyType);
  const plan = recommendPlan(checked.answers, lead.companyType);
  const nextStep = result.intent.flags.includes("pilot") ? "pilot" : result.intent.flags.includes("demo") ? "demo" : result.intent.flags.includes("conversation") ? "conversation" : "info";
  await db.insert(diagnoses).values({
    contactId: contact.id,
    answers: checked.answers,
    maturity: result.maturity,
    gaps: result.gaps,
    fitDelta: result.leadScoreDelta.fit,
    commercialDelta: result.leadScoreDelta.commercial,
    accountRelevance: result.accountScore.relevance,
    accountScale: result.accountScore.scale,
    accountExposure: result.accountScore.exposure,
    accountStrategic: result.accountScore.strategic,
    accountTotal: result.accountScore.total,
    intentFlags: result.intent.flags,
    critical: result.intent.critical,
    commercialIntent: result.intent.commercial,
    opportunity: result.opportunity,
    routing: result.routing,
    nextStep,
    recommendedPlan: plan.planId,
    recommendedPilot: plan.pilot,
  });
  if (contact.accountId) {
    await db.update(accounts).set({ diagRelevance: result.accountScore.relevance, diagScale: result.accountScore.scale, diagExposure: result.accountScore.exposure, diagStrategic: result.accountScore.strategic }).where(eq(accounts.id, contact.accountId));
  }
  await recordEvent({ contactId: contact.id, accountId: contact.accountId, type: "DIAGNOSIS_STARTED", source: "site", dedupeKey: `${rid}:diag_start` });
  await recordEvent({ contactId: contact.id, accountId: contact.accountId, type: "DIAGNOSIS_COMPLETED", source: "site", dedupeKey: `${rid}:diag_done`, data: { routing: result.routing, gaps: result.gaps, nextStep } });
  // Los puntos comerciales del diagnóstico ya están en el delta: estos eventos marcan la intención sin sumar dos veces.
  if (result.intent.commercial) await recordEvent({ contactId: contact.id, accountId: contact.accountId, type: "COMMERCIAL_INTENT_DETECTED", source: "site", dedupeKey: `${rid}:intent`, noPoints: true, data: { via: "diagnostico" } });
  const wantsDemo = result.intent.flags.includes("demo") || result.intent.flags.includes("pilot");
  if (wantsDemo) await recordEvent({ contactId: contact.id, accountId: contact.accountId, type: "DEMO_REQUESTED", source: "site", dedupeKey: `${rid}:demo`, noPoints: true, data: { via: "diagnostico", nextStep, demoTermsVersion: typeof p.contact.demoTermsVersion === "string" ? p.contact.demoTermsVersion.slice(0, 40) : null } });

  const c = (await afterChange(contact.id, { meaningful: true })) ?? contact;

  // Resultado por correo (MKT-05 §8) — transaccional, lo pidió al completar el diagnóstico
  const weakest = [...result.maturity].filter((b) => b.level !== "avanzado").sort((a, b) => a.ratio - b.ratio);
  const rec = RECOMMENDATIONS[weakest[0]?.blockId ?? "B"];
  const level = { inicial: "Inicial", en_desarrollo: "En desarrollo", avanzado: "Avanzado" } as const;
  const dg1 = await sendTemplateToContact(c, "dg1", {
    workflow: "WF-03",
    vars: {
      resumen_madurez: result.maturity.map((m) => `- **${m.label}:** ${level[m.level]}`).join("\n"),
      recomendacion: `${rec.title}. ${rec.text}`,
      recomendacion_cta: rec.linkLabel,
      recomendacion_url: rec.href,
      camino: plan.path.map((step, i) => `${i + 1}. ${step}`).join("\n"),
      plan_nombre: plan.planName,
      plan_precio: plan.planId === "enterprise" ? `desde ${plan.price} USD / año` : `${plan.price} ${plan.priceNote}`,
      plan_motivo: [plan.reason, plan.note, plan.pilot ? `Le sugerimos empezar con un Piloto EUDR (${PILOT_SUMMARY.price} por proyecto) y continuar en ${plan.planName} al terminarlo.` : ""].filter(Boolean).join(" "),
      beneficios: plan.benefits.map((b) => `- ${b}`).join("\n"),
      plan_demo_url: plan.demoHref,
    },
  });
  // dg1 es la bienvenida del diagnóstico: cuenta como tal (no se envía también w0).
  if (dg1.status === "SENT" || dg1.status === "OUTBOX") await markWelcomed(c, "dg1");

  // Salidas (MKT-05 §5): intención crítica → WF-04; conversación → revisión comercial (handoff sin demo)
  if (wantsDemo) await createHandoff(c, nextStep === "pilot" ? "diagnostico_piloto" : "diagnostico_demo");
  else if (result.intent.flags.includes("conversation")) await createHandoff(c, "intencion_comercial", { sendConfirmation: false });
  await syncWorkflows(c.id);
  // MKT-16: con el diagnóstico completo y una solicitud de demo abierta (del formulario o de f3), se evalúa la demo.
  await markVerified(c.id, p.contact.emailVerified);
  await considerTrial(c.id);
  return { ok: true, contactId: c.id, created, result };
}

/** Eventos del sitio de contactos ya identificados (cookie firmada). Solo los que van al CRM según MKT-02 §3. */
export const SITE_EVENTS_TO_CRM: Record<string, string> = {
  PLATFORM_EXPLORED: "PRODUCT_VIEWED",
  SOLUTION_PAGE_VIEWED: "PRODUCT_VIEWED",
  EUDR_CONTENT_EXPLORED: "PRODUCT_VIEWED",
  INTEGRATION_CTA_CLICKED: "PRODUCT_VIEWED",
  PRICING_VIEWED: "PRODUCT_VIEWED",
  WHATSAPP_CLICKED: "WHATSAPP_CLICKED",
  DIAGNOSIS_STARTED: "DIAGNOSIS_STARTED",
};

export async function ingestSiteEvent(contactId: string, siteEvent: string, data: { page?: string; cta_id?: string } = {}) {
  const type = SITE_EVENTS_TO_CRM[siteEvent];
  if (!type) return { ok: false as const, error: "event_not_mapped" };
  const [c] = await db.select({ id: contacts.id, accountId: contacts.accountId }).from(contacts).where(eq(contacts.id, contactId));
  if (!c) return { ok: false as const, error: "unknown_contact" };
  if (type === "WHATSAPP_CLICKED") await db.update(contacts).set({ whatsappHandoff: true }).where(eq(contacts.id, c.id));
  const ev = await recordEvent({ contactId: c.id, accountId: c.accountId, type, source: "site", data: { siteEvent, page: str(data.page, 300), cta_id: str(data.cta_id, 120) } });
  await afterChange(c.id, { meaningful: ev.meaningful });
  return { ok: true as const };
}

/** Preferencias (MKT-04 §3): baja → MARKETING_UNSUBSCRIBED + MARKETING_SUPPRESSED; solo_recursos; todo. */
export async function applyPreference(contact: Contact, choice: "todo" | "solo_recursos" | "baja", via: "token" | "email" | "one_click" | "user", userId?: string) {
  const now = new Date();
  if (choice === "baja") {
    await db.update(contacts).set({ suppressed: true, suppressedAt: now, suppressedReason: via === "user" ? "manual" : "baja", unsubscribedAt: now }).where(eq(contacts.id, contact.id));
    await recordEvent({ contactId: contact.id, type: "MARKETING_UNSUBSCRIBED", source: via === "user" ? "user" : "email", userId, data: { via } });
    await recordEvent({ contactId: contact.id, type: "MARKETING_SUPPRESSED", source: via === "user" ? "user" : "email", userId, data: { via } });
  } else if (choice === "solo_recursos") {
    await db.update(contacts).set({ contentPreference: "solo_recursos" }).where(eq(contacts.id, contact.id));
    await recordEvent({ contactId: contact.id, type: "PREFERENCES_UPDATED", source: "email", userId, data: { choice, via } });
  } else {
    // "todo" solo reactiva marketing con el enlace personal (token), nunca solo con el correo escrito en un formulario
    if (via === "email") return { ok: true };
    await db.update(contacts).set({ contentPreference: "todo", suppressed: false, suppressedAt: null, suppressedReason: null, marketingOptIn: true, marketingOptInAt: contact.marketingOptInAt ?? now }).where(eq(contacts.id, contact.id));
    await recordEvent({ contactId: contact.id, type: "PREFERENCES_UPDATED", source: "email", userId, data: { choice, via } });
    if (contact.engagementStatus !== "ACTIVE") {
      await afterChange(contact.id, { meaningful: true });
      return { ok: true };
    }
  }
  await syncWorkflows(contact.id);
  return { ok: true };
}

/** Descarga directa de un recurso por un contacto ya identificado (p. ej. desde el resultado del diagnóstico). */
export const DOWNLOADABLE_RESOURCES = ["checklist-eudr", "guia-trazabilidad"] as const;
export async function ingestContentDownload(contactId: string, resourceId: string, data: { cta_id?: string } = {}) {
  if (!(DOWNLOADABLE_RESOURCES as readonly string[]).includes(resourceId)) return { ok: false as const, error: "unknown_resource" };
  const [c] = await db.select({ id: contacts.id, accountId: contacts.accountId }).from(contacts).where(eq(contacts.id, contactId));
  if (!c) return { ok: false as const, error: "unknown_contact" };
  const ev = await recordEvent({ contactId: c.id, accountId: c.accountId, type: "CONTENT_DOWNLOADED", source: "site", key: resourceId, dedupeKey: `${c.id}:${resourceId}:download`, data: { resourceId, via: "resultado_diagnostico", cta_id: str(data.cta_id, 120) } });
  if (!ev.duplicate) await afterChange(c.id, { meaningful: ev.meaningful });
  return { ok: true as const, duplicate: Boolean(ev.duplicate) };
}
