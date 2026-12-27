/**
 * CRM interno AGRODEVEC — modelo de datos (MKT-00 §10: Contact, Account, Attribution, Workflow, Diagnosis, Sales, Consent).
 * Reglas: Lead y Account son unidades distintas; Lead Score, Account Score, Engagement Status, Lifecycle y estados de demo
 * son campos separados; MARKETING_SUPPRESSED tiene prioridad sobre cualquier workflow de marketing.
 */
import { randomBytes, randomUUID } from "node:crypto";
import { relations } from "drizzle-orm";
import { boolean, index, integer, jsonb, pgEnum, pgTable, real, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

const id = () => text("id").primaryKey().$defaultFn(() => randomUUID());
const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });
const createdAt = () => ts("created_at").notNull().defaultNow();
const updatedAt = () => ts("updated_at").notNull().defaultNow().$onUpdate(() => new Date());
export const newToken = () => randomBytes(24).toString("base64url");

// ---------------------------------------------------------------- Usuarios y seguridad

export const roleEnum = pgEnum("role", ["SUPERADMIN", "MARKETING", "COMERCIAL", "LECTURA"]);
export type Role = (typeof roleEnum.enumValues)[number];

export const users = pgTable("users", {
  id: id(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  title: text("title"),
  role: roleEnum("role").notNull().default("LECTURA"),
  passwordHash: text("password_hash").notNull(),
  active: boolean("active").notNull().default(true),
  mustChangePassword: boolean("must_change_password").notNull().default(true),
  failedLogins: integer("failed_logins").notNull().default(0),
  lockedUntil: ts("locked_until"),
  lastLoginAt: ts("last_login_at"),
  /** Agenda de demostraciones guiadas que el lead reserva solo (lib/booking.ts). Null = sin agenda publicada. */
  agenda: jsonb("agenda").$type<Agenda>(),
  /** Clave del conector del asistente de IA (lib/assistant/key.ts): solo su huella SHA-256; la clave se muestra una vez. */
  assistantKeyHash: text("assistant_key_hash").unique(),
  assistantKeyHint: text("assistant_key_hint"),
  assistantKeyCreatedAt: ts("assistant_key_created_at"),
  assistantKeyLastUsedAt: ts("assistant_key_last_used_at"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export type Agenda = {
  enabled: boolean;
  meetingUrl: string; // sala fija de videollamada (Meet, Teams, Zoom)
  slotMinutes: 30 | 45 | 60;
  minNoticeHours: number; // anticipación mínima para reservar
  horizonDays: number; // cuántos días hacia adelante se ofrecen
  days: Record<string, [string, string][]>; // "1".."5" (lunes..viernes, también "6"/"0") → franjas hh:mm
  blocked: string[]; // días sin atención (feriados, vacaciones), aaaa-mm-dd
};

export const sessions = pgTable("sessions", {
  id: id(),
  tokenHash: text("token_hash").notNull().unique(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: ts("expires_at").notNull(),
  createdAt: createdAt(),
  lastSeenAt: ts("last_seen_at").notNull().defaultNow(),
  ip: text("ip"),
  userAgent: text("user_agent"),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

export const auditLog = pgTable("audit_log", {
  id: id(),
  at: ts("at").notNull().defaultNow(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  entityType: text("entity_type"),
  entityId: text("entity_id"),
  detail: jsonb("detail"),
  ip: text("ip"),
}, (t) => [index("audit_at_idx").on(t.at), index("audit_entity_idx").on(t.entityType, t.entityId)]);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: updatedAt(),
  updatedBy: text("updated_by"),
});

// Límite de intentos de login por IP/correo (persistente, sirve con varias instancias)
/** Recuperación de contraseña por correo: enlace de un solo uso (solo se guarda el hash), vence en 60 minutos. */
export const passwordResets = pgTable("password_resets", {
  id: id(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: ts("expires_at").notNull(),
  usedAt: ts("used_at"),
  ip: text("ip"),
  createdAt: createdAt(),
}, (t) => [index("password_resets_user_idx").on(t.userId, t.createdAt)]);

export const loginAttempts = pgTable("login_attempts", {
  id: id(),
  key: text("key").notNull(),
  at: ts("at").notNull().defaultNow(),
}, (t) => [index("login_attempts_key_idx").on(t.key, t.at)]);

// ---------------------------------------------------------------- Cuentas (ABM, WF-05)

export const tierEnum = pgEnum("abm_tier", ["TIER_1", "TIER_2", "TIER_3", "NONE"]);
export const abmStatusEnum = pgEnum("abm_status", [
  "POR_INVESTIGAR", "INVESTIGADA", "CONTACTOS_IDENTIFICADOS", "CONTACTADA", "ENGAGED",
  "CONVERSACION", "REUNION", "OPORTUNIDAD", "PILOTO", "DESCARTADA",
]);
export type AbmTier = (typeof tierEnum.enumValues)[number];
export type AbmStatus = (typeof abmStatusEnum.enumValues)[number];

export const accounts = pgTable("accounts", {
  id: id(),
  name: text("name").notNull(),
  domain: text("domain").unique(),
  segment: text("segment"),
  industry: text("industry"),
  country: text("country"),
  website: text("website"),
  source: text("source"),
  isEnterprise: boolean("is_enterprise").notNull().default(false),
  criteria: jsonb("criteria").$type<Record<string, string>>(),
  diagRelevance: integer("diag_relevance").notNull().default(0),
  diagScale: integer("diag_scale").notNull().default(0),
  diagExposure: integer("diag_exposure").notNull().default(0),
  diagStrategic: integer("diag_strategic").notNull().default(0),
  scoreRelevance: integer("score_relevance").notNull().default(0),
  scoreScale: integer("score_scale").notNull().default(0),
  scoreExposure: integer("score_exposure").notNull().default(0),
  scoreStrategic: integer("score_strategic").notNull().default(0),
  accountScore: integer("account_score").notNull().default(0),
  missingCriteria: integer("missing_criteria").notNull().default(12),
  tier: tierEnum("tier").notNull().default("NONE"),
  tierReason: text("tier_reason"),
  abmStatus: abmStatusEnum("abm_status").notNull().default("POR_INVESTIGAR"),
  abmActive: boolean("abm_active").notNull().default(false),
  abmActivatedAt: ts("abm_activated_at"),
  engagementLevel: text("engagement_level").notNull().default("Bajo"),
  coverage: real("coverage").notNull().default(0),
  lastActivityAt: ts("last_activity_at"),
  research: jsonb("research").$type<Record<string, string>>(),
  notes: text("notes"),
  ownerId: text("owner_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("accounts_score_idx").on(t.accountScore), index("accounts_tier_idx").on(t.tier)]);

// ---------------------------------------------------------------- Contactos (leads)

export const lifecycleEnum = pgEnum("lifecycle", ["LEAD", "MQL", "SQL", "OPPORTUNITY", "CUSTOMER"]);
export const engagementStatusEnum = pgEnum("engagement_status", ["ACTIVE", "REENGAGEMENT", "INACTIVE"]);
export const buyingRoleEnum = pgEnum("buying_role", [
  "DECISOR", "USUARIO_PRINCIPAL", "INFLUENCIADOR_TECNICO", "FINANZAS", "SOSTENIBILIDAD_CALIDAD", "CAMPEON", "BLOQUEADOR",
]);
export type Lifecycle = (typeof lifecycleEnum.enumValues)[number];
export type EngagementStatus = (typeof engagementStatusEnum.enumValues)[number];
export type BuyingRole = (typeof buyingRoleEnum.enumValues)[number];

export type Touch = { utms?: Record<string, string>; page?: string; section?: string; cta_id?: string; at?: string };

export const contacts = pgTable("contacts", {
  id: id(),
  email: text("email").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  jobTitle: text("job_title"),
  company: text("company"),
  phone: text("phone"),
  companyType: text("company_type"),
  market: text("market"),
  traceabilityStatus: text("traceability_status"),
  /** Legado de la versión genérica del sitio (oct-2026); ya no se captura. */
  businessNeed: text("business_need"),
  segment: text("segment"),
  freeEmail: boolean("free_email").notNull().default(false),
  isTest: boolean("is_test").notNull().default(false),
  source: text("source").notNull().default("inbound"),
  buyingRole: buyingRoleEnum("buying_role"),
  contactEngagement: text("contact_engagement"),
  accountId: text("account_id").references(() => accounts.id, { onDelete: "set null" }),
  ownerId: text("owner_id").references(() => users.id, { onDelete: "set null" }),

  scoreFitForm: integer("score_fit_form").notNull().default(0),
  scoreFitDiag: integer("score_fit_diag").notNull().default(0),
  scoreFit: integer("score_fit").notNull().default(0),
  scoreEngagement: integer("score_engagement").notNull().default(0),
  scoreCommercial: integer("score_commercial").notNull().default(0),
  leadScore: integer("lead_score").notNull().default(0),
  icpValid: boolean("icp_valid").notNull().default(false),
  commercialIntent: boolean("commercial_intent").notNull().default(false),

  lifecycle: lifecycleEnum("lifecycle").notNull().default("LEAD"),
  mqlAt: ts("mql_at"),
  sqlAt: ts("sql_at"),
  engagementStatus: engagementStatusEnum("engagement_status").notNull().default("ACTIVE"),
  lastMeaningfulEngagementAt: ts("last_meaningful_engagement_at"),
  inactiveAt: ts("inactive_at"),
  activeWorkflow: text("active_workflow"),

  consentAt: ts("consent_at"),
  privacyPolicyVersion: text("privacy_policy_version"),
  marketingOptIn: boolean("marketing_opt_in").notNull().default(false),
  marketingOptInAt: ts("marketing_opt_in_at"),
  contentPreference: text("content_preference").notNull().default("todo"),
  suppressed: boolean("suppressed").notNull().default(false),
  suppressedAt: ts("suppressed_at"),
  suppressedReason: text("suppressed_reason"),
  unsubscribedAt: ts("unsubscribed_at"),
  whatsappHandoff: boolean("whatsapp_handoff").notNull().default(false),
  bounced: boolean("bounced").notNull().default(false),
  /** Primera vez que la persona confirmó su correo con el enlace enviado (formularios del sitio). */
  emailVerifiedAt: ts("email_verified_at"),
  /** Actividad en el sitio (cookie agrodevec_vid, solo con consentimiento de analítica). Resumen de web_events. */
  webFirstSeenAt: ts("web_first_seen_at"),
  webLastSeenAt: ts("web_last_seen_at"),
  webSessions: integer("web_sessions").notNull().default(0),
  webPageviews: integer("web_pageviews").notNull().default(0),

  firstTouch: jsonb("first_touch").$type<Touch>(),
  lastTouch: jsonb("last_touch").$type<Touch>(),
  firstConversionAt: ts("first_conversion_at"),
  lastConversionAt: ts("last_conversion_at"),
  firstUtmSource: text("first_utm_source"),
  firstUtmMedium: text("first_utm_medium"),
  firstUtmCampaign: text("first_utm_campaign"),
  firstUtmContent: text("first_utm_content"),
  lastUtmSource: text("last_utm_source"),
  lastUtmMedium: text("last_utm_medium"),
  lastUtmCampaign: text("last_utm_campaign"),
  lastUtmContent: text("last_utm_content"),
  lastCtaId: text("last_cta_id"),
  /** Canal de origen fijado a mano (p. ej. llegó por WhatsApp o en un evento). Null = se deduce del primer toque (lib/origin.ts). */
  originChannel: text("origin_channel"),
  firstResourceId: text("first_resource_id"),

  prefToken: text("pref_token").notNull().unique().$defaultFn(newToken),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  index("contacts_lifecycle_idx").on(t.lifecycle),
  index("contacts_score_idx").on(t.leadScore),
  index("contacts_created_idx").on(t.createdAt),
  index("contacts_account_idx").on(t.accountId),
]);

// ---------------------------------------------------------------- Eventos normalizados (MKT-00 §10)

export const events = pgTable("events", {
  id: id(),
  type: text("type").notNull(),
  occurredAt: ts("occurred_at").notNull().defaultNow(),
  contactId: text("contact_id").references(() => contacts.id, { onDelete: "cascade" }),
  accountId: text("account_id").references(() => accounts.id, { onDelete: "set null" }),
  source: text("source").notNull().default("system"),
  data: jsonb("data").$type<Record<string, unknown>>(),
  engagementPoints: integer("engagement_points").notNull().default(0),
  commercialPoints: integer("commercial_points").notNull().default(0),
  meaningful: boolean("meaningful").notNull().default(false),
  dedupeKey: text("dedupe_key").unique(),
  userId: text("user_id"),
}, (t) => [index("events_type_idx").on(t.type, t.occurredAt), index("events_contact_idx").on(t.contactId, t.occurredAt)]);

// ---------------------------------------------------------------- Actividad en el sitio (MKT-15)

/**
 * Visitante del sitio identificado por la cookie propia agrodevec_vid (aleatoria, sin datos personales).
 * Solo existe si la persona aceptó las cookies analíticas. Cuando confirma un formulario se une a su contacto
 * y su recorrido previo pasa a la ficha. Sin contacto: se borra a los 13 meses sin visitas (y sus páginas a los 90 días).
 */
export const visitors = pgTable("visitors", {
  id: text("id").primaryKey(), // valor de la cookie agrodevec_vid
  contactId: text("contact_id").references(() => contacts.id, { onDelete: "cascade" }),
  firstSeenAt: ts("first_seen_at").notNull().defaultNow(),
  lastSeenAt: ts("last_seen_at").notNull().defaultNow(),
  linkedAt: ts("linked_at"),
  firstTouch: jsonb("first_touch").$type<WebTouch>(),
  sessions: integer("sessions").notNull().default(0),
  pageviews: integer("pageviews").notNull().default(0),
  device: text("device"), // movil | escritorio
}, (t) => [index("visitors_contact_idx").on(t.contactId), index("visitors_seen_idx").on(t.lastSeenAt)]);
export type WebTouch = { utms?: Record<string, string>; referrerHost?: string; landing?: string; at?: string };

export const webEvents = pgTable("web_events", {
  id: id(),
  visitorId: text("visitor_id").notNull().references(() => visitors.id, { onDelete: "cascade" }),
  contactId: text("contact_id").references(() => contacts.id, { onDelete: "cascade" }),
  sessionId: text("session_id").notNull(),
  type: text("type").notNull(), // page_view | page_engaged | cta
  path: text("path").notNull(),
  pageGroup: text("page_group").notNull(),
  title: text("title"),
  referrerHost: text("referrer_host"),
  utms: jsonb("utms").$type<Record<string, string>>(),
  seconds: integer("seconds"),
  scroll: integer("scroll"),
  data: jsonb("data").$type<Record<string, unknown>>(),
  occurredAt: ts("occurred_at").notNull().defaultNow(),
}, (t) => [
  index("web_events_visitor_idx").on(t.visitorId, t.occurredAt),
  index("web_events_contact_idx").on(t.contactId, t.occurredAt),
  index("web_events_time_idx").on(t.occurredAt),
  index("web_events_session_idx").on(t.sessionId),
]);
export type WebEvent = typeof webEvents.$inferSelect;

/** Decisiones del banner de cookies por día (conteo anónimo, sin identificadores). */
export const consentStats = pgTable("consent_stats", {
  day: text("day").notNull(), // AAAA-MM-DD (hora de Ecuador)
  decision: text("decision").notNull(), // todas | rechazo | personalizado | revocado
  count: integer("count").notNull().default(0),
}, (t) => [uniqueIndex("consent_stats_pk").on(t.day, t.decision)]);

// ---------------------------------------------------------------- Envíos pendientes de confirmar el correo (WF-01)

/**
 * Diagnóstico, demo y contacto entran al CRM solo cuando la persona abre el enlace de confirmación.
 * Mientras tanto el envío queda aquí. Los no confirmados se borran a los 7 días; los confirmados a los 30 (LOPDP).
 */
export const pendingSubmissions = pgTable("pending_submissions", {
  id: id(),
  kind: text("kind").notNull(), // diagnosis | demo | contact | resource
  email: text("email").notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: ts("expires_at").notNull(),
  sends: integer("sends").notNull().default(1),
  lastSentAt: ts("last_sent_at").notNull().defaultNow(),
  confirmedAt: ts("confirmed_at"),
  contactId: text("contact_id").references(() => contacts.id, { onDelete: "set null" }),
  createdAt: createdAt(),
}, (t) => [index("pending_email_idx").on(t.email, t.createdAt), index("pending_created_idx").on(t.createdAt)]);
export type PendingSubmission = typeof pendingSubmissions.$inferSelect;

// ---------------------------------------------------------------- Diagnóstico (WF-03)

export const diagnoses = pgTable("diagnoses", {
  id: id(),
  contactId: text("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  createdAt: createdAt(),
  answers: jsonb("answers").notNull().$type<Record<string, string | string[]>>(),
  maturity: jsonb("maturity").notNull().$type<{ blockId: string; label: string; ratio: number; level: string }[]>(),
  gaps: integer("gaps").notNull(),
  fitDelta: integer("fit_delta").notNull(),
  commercialDelta: integer("commercial_delta").notNull(),
  accountRelevance: integer("account_relevance").notNull(),
  accountScale: integer("account_scale").notNull(),
  accountExposure: integer("account_exposure").notNull(),
  accountStrategic: integer("account_strategic").notNull(),
  accountTotal: integer("account_total").notNull(),
  intentFlags: jsonb("intent_flags").notNull().$type<string[]>(),
  critical: boolean("critical").notNull(),
  commercialIntent: boolean("commercial_intent").notNull(),
  opportunity: boolean("opportunity").notNull(),
  routing: text("routing").notNull(),
  nextStep: text("next_step"),
  /** Plan sugerido al prospecto en la pantalla de resultados y en el correo dg1 (starter|professional|business|enterprise). */
  recommendedPlan: text("recommended_plan"),
  recommendedPilot: boolean("recommended_pilot").notNull().default(false),
}, (t) => [index("diagnoses_contact_idx").on(t.contactId)]);

// ---------------------------------------------------------------- Workflows

export const enrollmentStatusEnum = pgEnum("enrollment_status", ["ACTIVE", "PAUSED", "COMPLETED", "EXITED"]);
export type EnrollmentStatus = (typeof enrollmentStatusEnum.enumValues)[number];

export const enrollments = pgTable("enrollments", {
  id: id(),
  contactId: text("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  workflow: text("workflow").notNull(), // WF-02 | WF-03 | WF-06
  status: enrollmentStatusEnum("status").notNull().default("ACTIVE"),
  step: integer("step").notNull().default(0),
  startedAt: ts("started_at").notNull().defaultNow(),
  nextRunAt: ts("next_run_at"),
  pausedAt: ts("paused_at"),
  endedAt: ts("ended_at"),
  exitReason: text("exit_reason"),
  updatedAt: updatedAt(),
}, (t) => [index("enrollments_due_idx").on(t.status, t.nextRunAt), index("enrollments_contact_idx").on(t.contactId, t.workflow)]);

// ---------------------------------------------------------------- Correo

export const emailTemplates = pgTable("email_templates", {
  key: text("key").primaryKey(),
  workflow: text("workflow").notNull(),
  name: text("name").notNull(),
  kind: text("kind").notNull(), // auto | manual | interno
  transactional: boolean("transactional").notNull().default(false),
  dayOffset: integer("day_offset"),
  subject: text("subject").notNull(),
  preheader: text("preheader"),
  body: text("body").notNull(),
  ctaLabel: text("cta_label"),
  ctaUrl: text("cta_url"),
  cta2Label: text("cta2_label"),
  cta2Url: text("cta2_url"),
  utmCampaign: text("utm_campaign"),
  utmContent: text("utm_content"),
  active: boolean("active").notNull().default(true),
  needsReview: boolean("needs_review").notNull().default(false),
  version: integer("version").notNull().default(1),
  updatedAt: updatedAt(),
  updatedBy: text("updated_by"),
});

export const emailStatusEnum = pgEnum("email_status", ["OUTBOX", "QUEUED", "SENT", "FAILED", "SKIPPED"]);
export type EmailStatus = (typeof emailStatusEnum.enumValues)[number];

export const campaigns = pgTable("campaigns", {
  id: id(),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  preheader: text("preheader"),
  body: text("body").notNull(),
  ctaLabel: text("cta_label"),
  ctaUrl: text("cta_url"),
  utmCampaign: text("utm_campaign").notNull(),
  audience: jsonb("audience").notNull().$type<CampaignAudience>(),
  status: text("status").notNull().default("BORRADOR"),
  createdAt: createdAt(),
  sentAt: ts("sent_at"),
  createdBy: text("created_by"),
  stats: jsonb("stats").$type<Record<string, number>>(),
});
export type CampaignAudience = { segments?: string[]; lifecycles?: string[]; minScore?: number; includeSoloRecursos?: boolean };

export const emailMessages = pgTable("email_messages", {
  id: id(),
  token: text("token").notNull().unique().$defaultFn(newToken),
  contactId: text("contact_id").references(() => contacts.id, { onDelete: "cascade" }),
  toEmail: text("to_email").notNull(),
  templateKey: text("template_key"),
  workflow: text("workflow"),
  transactional: boolean("transactional").notNull().default(false),
  subject: text("subject").notNull(),
  html: text("html").notNull(),
  text: text("text").notNull(),
  links: jsonb("links").$type<{ i: number; url: string }[]>(),
  status: emailStatusEnum("status").notNull().default("QUEUED"),
  error: text("error"),
  providerId: text("provider_id"),
  createdAt: createdAt(),
  sentAt: ts("sent_at"),
  firstClickAt: ts("first_click_at"),
  clicks: integer("clicks").notNull().default(0),
  sentById: text("sent_by_id").references(() => users.id, { onDelete: "set null" }),
  campaignId: text("campaign_id").references(() => campaigns.id, { onDelete: "set null" }),
}, (t) => [index("emails_contact_idx").on(t.contactId, t.createdAt), index("emails_template_idx").on(t.templateKey), index("emails_created_idx").on(t.createdAt)]);

// ---------------------------------------------------------------- Ventas (WF-04)

export const handoffStatusEnum = pgEnum("handoff_status", [
  "SOLICITADA", "CONTACTADA", "AGENDADA", "REALIZADA", "NO_ASISTIO", "CERRADA_SIN_RESPUESTA", "DESCARTADA",
]);
export type HandoffStatus = (typeof handoffStatusEnum.enumValues)[number];

export const handoffs = pgTable("handoffs", {
  id: id(),
  contactId: text("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  accountId: text("account_id").references(() => accounts.id, { onDelete: "set null" }),
  trigger: text("trigger").notNull(),
  status: handoffStatusEnum("status").notNull().default("SOLICITADA"),
  isDemo: boolean("is_demo").notNull().default(true),
  requestedAt: ts("requested_at").notNull().defaultNow(),
  slaDueAt: ts("sla_due_at").notNull(),
  reassignDueAt: ts("reassign_due_at").notNull(),
  firstContactAt: ts("first_contact_at"),
  slaMet: boolean("sla_met"),
  slaAlertedAt: ts("sla_alerted_at"),
  reassignAlertedAt: ts("reassign_alerted_at"),
  attempts: integer("attempts").notNull().default(0),
  lastAttemptAt: ts("last_attempt_at"),
  scheduledFor: ts("scheduled_for"),
  meetingUrl: text("meeting_url"),
  reminderSentAt: ts("reminder_sent_at"),
  completedAt: ts("completed_at"),
  noShowAt: ts("no_show_at"),
  closedAt: ts("closed_at"),
  summary: jsonb("summary").$type<Record<string, unknown>>(),
  discovery: jsonb("discovery").$type<Record<string, string>>(),
  notes: text("notes"),
  ownerId: text("owner_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("handoffs_status_idx").on(t.status), index("handoffs_requested_idx").on(t.requestedAt)]);

// ---------------------------------------------------------------- Demo de autoservicio (MKT-16 / ADR-0010 de Terra Link)

/**
 * Una demo de autoservicio por solicitud. Estados (MKT-16 §7): SOLICITADA → EN_REVISION → APROBADA → PROVISIONADA →
 * ACTIVA → POR_VENCER → VENCIDA → (CONVERTIDA | CERRADA); además RECHAZADA, GUIADA (se ofreció demo guiada) y
 * ERROR_PROVISION. «Demo solicitada ≠ otorgada ≠ iniciada ≠ oportunidad»: cada fecha se guarda por separado.
 * El enlace de acceso de Terra Link NO se guarda: llega una sola vez y se envía en T0.
 */
export const trials = pgTable("trials", {
  id: id(),
  /** Referencia enviada a Terra Link (clave de idempotencia). */
  trialRef: text("trial_ref").notNull().unique(),
  contactId: text("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  handoffId: text("handoff_id").references(() => handoffs.id, { onDelete: "set null" }),
  accountId: text("account_id").references(() => accounts.id, { onDelete: "set null" }),
  /** A · B · ABM · C (MKT-16 §4) y sus motivos, congelados al evaluar. */
  decision: text("decision").notNull(),
  reasons: jsonb("reasons").notNull().$type<string[]>(),
  profile: text("profile"), // EXPORTER | COOP | BUYER | null (productor u otro)
  focusBlocks: jsonb("focus_blocks").notNull().$type<string[]>().default([]),
  durationDays: integer("duration_days"),
  status: text("status").notNull(),
  leadScoreAtDecision: integer("lead_score_at_decision").notNull().default(0),
  tlOrganizationId: text("tl_organization_id"),
  expiresAt: ts("expires_at"),
  provisionedAt: ts("provisioned_at"),
  startedAt: ts("started_at"),
  activeDays: integer("active_days").notNull().default(0),
  milestones: jsonb("milestones").notNull().$type<string[]>().default([]),
  extensions: integer("extensions").notNull().default(0),
  lastEventAt: ts("last_event_at"),
  error: text("error"),
  attempts: integer("attempts").notNull().default(0),
  decidedById: text("decided_by_id").references(() => users.id, { onDelete: "set null" }),
  rejectReason: text("reject_reason"),
  /** Envíos de la serie WF-04T (uno por paso). */
  sent: jsonb("sent").notNull().$type<Record<string, string>>().default({}),
  closedAt: ts("closed_at"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("trials_status_idx").on(t.status), index("trials_contact_idx").on(t.contactId), index("trials_created_idx").on(t.createdAt)]);

export const stageEnum = pgEnum("opportunity_stage", ["DESCUBRIMIENTO", "PROPUESTA", "SESION_TECNICA", "PILOTO", "NEGOCIACION", "GANADA", "PERDIDA"]);
export type OpportunityStage = (typeof stageEnum.enumValues)[number];

export const opportunities = pgTable("opportunities", {
  id: id(),
  name: text("name").notNull(),
  accountId: text("account_id").references(() => accounts.id, { onDelete: "set null" }),
  contactId: text("contact_id").references(() => contacts.id, { onDelete: "set null" }),
  stage: stageEnum("stage").notNull().default("DESCUBRIMIENTO"),
  plan: text("plan"),
  amountUsd: integer("amount_usd"),
  /** Proyección de ventas: fecha probable de cierre y probabilidad (null = la de la etapa, lib/forecast.ts). */
  expectedCloseAt: ts("expected_close_at"),
  probability: integer("probability"),
  nextStep: text("next_step").notNull(),
  nextStepAt: ts("next_step_at").notNull(),
  lossReason: text("loss_reason"),
  missingFeatures: jsonb("missing_features").$type<string[]>(),
  source: text("source").notNull().default("inbound"),
  ownerId: text("owner_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
  closedAt: ts("closed_at"),
}, (t) => [index("opps_stage_idx").on(t.stage)]);

export const activities = pgTable("activities", {
  id: id(),
  type: text("type").notNull(), // llamada | correo | whatsapp | reunion | linkedin | nota
  outcome: text("outcome"),
  body: text("body"),
  at: ts("at").notNull().defaultNow(),
  isHumanContact: boolean("is_human_contact").notNull().default(false),
  contactId: text("contact_id").references(() => contacts.id, { onDelete: "cascade" }),
  accountId: text("account_id").references(() => accounts.id, { onDelete: "set null" }),
  handoffId: text("handoff_id"),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
}, (t) => [index("activities_contact_idx").on(t.contactId, t.at), index("activities_account_idx").on(t.accountId, t.at)]);

// ---------------------------------------------------------------- Derechos LOPDP

export const dataRequests = pgTable("data_requests", {
  id: id(),
  email: text("email").notNull(),
  kind: text("kind").notNull(),
  status: text("status").notNull().default("ABIERTA"),
  receivedAt: ts("received_at").notNull().defaultNow(),
  respondedAt: ts("responded_at"),
  notes: text("notes"),
  contactId: text("contact_id"),
});

// ---------------------------------------------------------------- Motor

export const engineRuns = pgTable("engine_runs", {
  id: id(),
  startedAt: ts("started_at").notNull().defaultNow(),
  finishedAt: ts("finished_at"),
  trigger: text("trigger").notNull(),
  summary: jsonb("summary").$type<Record<string, number>>(),
  error: text("error"),
});

// ---------------------------------------------------------------- Notificaciones internas

export const notifications = pgTable("notifications", {
  id: id(),
  createdAt: createdAt(),
  kind: text("kind").notNull(), // handoff_nuevo | sla_vencido | reasignar | mql | abm_sin_actividad | respuesta
  title: text("title").notNull(),
  body: text("body"),
  href: text("href"),
  userId: text("user_id"), // null = todo el equipo comercial
  readAt: ts("read_at"),
  dedupeKey: text("dedupe_key"),
}, (t) => [uniqueIndex("notifications_dedupe_idx").on(t.dedupeKey), index("notifications_created_idx").on(t.createdAt)]);

// ---------------------------------------------------------------- Conversaciones de WhatsApp (entrega 9)

/**
 * Mensajes de WhatsApp en la ficha del contacto, importados del chat exportado desde el teléfono del equipo.
 * La clave (hash de hora, autor y texto) evita duplicados al reimportar. Se borran con el contacto (LOPDP).
 */
export const whatsappMessages = pgTable("whatsapp_messages", {
  id: id(),
  contactId: text("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  key: text("key").notNull(),
  at: ts("at").notNull(),
  author: text("author").notNull(),
  fromContact: boolean("from_contact").notNull(),
  body: text("body").notNull(),
  media: boolean("media").notNull().default(false),
  importedById: text("imported_by_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("whatsapp_contact_key_uq").on(t.contactId, t.key), index("whatsapp_contact_at_idx").on(t.contactId, t.at)]);

// ---------------------------------------------------------------- Tareas y recordatorios del comercial

/**
 * Lista de trabajo del equipo. Las automáticas (kind = AUTO) las crea el motor con una clave única y se cierran solas
 * cuando el hecho ocurre (p. ej. se registra el primer contacto); las manuales las cierra la persona.
 */
export const tasks = pgTable("tasks", {
  id: id(),
  title: text("title").notNull(),
  notes: text("notes"),
  kind: text("kind").notNull().default("MANUAL"), // MANUAL | AUTO
  autoKey: text("auto_key").unique(),
  dueAt: ts("due_at").notNull(),
  ownerId: text("owner_id").references(() => users.id, { onDelete: "set null" }),
  contactId: text("contact_id").references(() => contacts.id, { onDelete: "cascade" }),
  handoffId: text("handoff_id").references(() => handoffs.id, { onDelete: "cascade" }),
  trialId: text("trial_id").references(() => trials.id, { onDelete: "cascade" }),
  opportunityId: text("opportunity_id").references(() => opportunities.id, { onDelete: "cascade" }),
  doneAt: ts("done_at"),
  doneById: text("done_by_id").references(() => users.id, { onDelete: "set null" }),
  resolution: text("resolution"), // "hecha" | "resuelta sola: …" | "descartada"
  remindedAt: ts("reminded_at"),
  createdById: text("created_by_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("tasks_owner_due_idx").on(t.ownerId, t.doneAt, t.dueAt), index("tasks_contact_idx").on(t.contactId)]);
export type Task = typeof tasks.$inferSelect;

// ---------------------------------------------------------------- Relaciones

export const contactsRelations = relations(contacts, ({ one, many }) => ({
  account: one(accounts, { fields: [contacts.accountId], references: [accounts.id] }),
  owner: one(users, { fields: [contacts.ownerId], references: [users.id] }),
  events: many(events),
  diagnoses: many(diagnoses),
  enrollments: many(enrollments),
  emails: many(emailMessages),
  handoffs: many(handoffs),
  activities: many(activities),
}));
export const accountsRelations = relations(accounts, ({ one, many }) => ({
  owner: one(users, { fields: [accounts.ownerId], references: [users.id] }),
  contacts: many(contacts),
  opportunities: many(opportunities),
}));
export const eventsRelations = relations(events, ({ one }) => ({ contact: one(contacts, { fields: [events.contactId], references: [contacts.id] }) }));
export const diagnosesRelations = relations(diagnoses, ({ one }) => ({ contact: one(contacts, { fields: [diagnoses.contactId], references: [contacts.id] }) }));
export const enrollmentsRelations = relations(enrollments, ({ one }) => ({ contact: one(contacts, { fields: [enrollments.contactId], references: [contacts.id] }) }));
export const emailMessagesRelations = relations(emailMessages, ({ one }) => ({ contact: one(contacts, { fields: [emailMessages.contactId], references: [contacts.id] }) }));
export const handoffsRelations = relations(handoffs, ({ one }) => ({
  contact: one(contacts, { fields: [handoffs.contactId], references: [contacts.id] }),
  account: one(accounts, { fields: [handoffs.accountId], references: [accounts.id] }),
  owner: one(users, { fields: [handoffs.ownerId], references: [users.id] }),
}));
export const opportunitiesRelations = relations(opportunities, ({ one }) => ({
  account: one(accounts, { fields: [opportunities.accountId], references: [accounts.id] }),
  contact: one(contacts, { fields: [opportunities.contactId], references: [contacts.id] }),
  owner: one(users, { fields: [opportunities.ownerId], references: [users.id] }),
}));
export const activitiesRelations = relations(activities, ({ one }) => ({
  contact: one(contacts, { fields: [activities.contactId], references: [contacts.id] }),
  user: one(users, { fields: [activities.userId], references: [users.id] }),
}));
export const sessionsRelations = relations(sessions, ({ one }) => ({ user: one(users, { fields: [sessions.userId], references: [users.id] }) }));
export const auditRelations = relations(auditLog, ({ one }) => ({ user: one(users, { fields: [auditLog.userId], references: [users.id] }) }));

export type Contact = typeof contacts.$inferSelect;
export type Account = typeof accounts.$inferSelect;
export type User = typeof users.$inferSelect;
export type Handoff = typeof handoffs.$inferSelect;
export type EmailTemplate = typeof emailTemplates.$inferSelect;
export type Enrollment = typeof enrollments.$inferSelect;
export type Event = typeof events.$inferSelect;
export type Trial = typeof trials.$inferSelect;
