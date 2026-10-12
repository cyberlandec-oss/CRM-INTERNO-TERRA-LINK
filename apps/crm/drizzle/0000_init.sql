CREATE TYPE "public"."abm_status" AS ENUM('POR_INVESTIGAR', 'INVESTIGADA', 'CONTACTOS_IDENTIFICADOS', 'CONTACTADA', 'ENGAGED', 'CONVERSACION', 'REUNION', 'OPORTUNIDAD', 'PILOTO', 'DESCARTADA');--> statement-breakpoint
CREATE TYPE "public"."buying_role" AS ENUM('DECISOR', 'USUARIO_PRINCIPAL', 'INFLUENCIADOR_TECNICO', 'FINANZAS', 'SOSTENIBILIDAD_CALIDAD', 'CAMPEON', 'BLOQUEADOR');--> statement-breakpoint
CREATE TYPE "public"."email_status" AS ENUM('OUTBOX', 'QUEUED', 'SENT', 'FAILED', 'SKIPPED');--> statement-breakpoint
CREATE TYPE "public"."engagement_status" AS ENUM('ACTIVE', 'REENGAGEMENT', 'INACTIVE');--> statement-breakpoint
CREATE TYPE "public"."enrollment_status" AS ENUM('ACTIVE', 'PAUSED', 'COMPLETED', 'EXITED');--> statement-breakpoint
CREATE TYPE "public"."handoff_status" AS ENUM('SOLICITADA', 'CONTACTADA', 'AGENDADA', 'REALIZADA', 'NO_ASISTIO', 'CERRADA_SIN_RESPUESTA', 'DESCARTADA');--> statement-breakpoint
CREATE TYPE "public"."lifecycle" AS ENUM('LEAD', 'MQL', 'SQL', 'OPPORTUNITY', 'CUSTOMER');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('SUPERADMIN', 'MARKETING', 'COMERCIAL', 'LECTURA');--> statement-breakpoint
CREATE TYPE "public"."opportunity_stage" AS ENUM('DESCUBRIMIENTO', 'PROPUESTA', 'SESION_TECNICA', 'PILOTO', 'NEGOCIACION', 'GANADA', 'PERDIDA');--> statement-breakpoint
CREATE TYPE "public"."abm_tier" AS ENUM('TIER_1', 'TIER_2', 'TIER_3', 'NONE');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"domain" text,
	"segment" text,
	"country" text,
	"website" text,
	"source" text,
	"is_enterprise" boolean DEFAULT false NOT NULL,
	"criteria" jsonb,
	"diag_relevance" integer DEFAULT 0 NOT NULL,
	"diag_scale" integer DEFAULT 0 NOT NULL,
	"diag_exposure" integer DEFAULT 0 NOT NULL,
	"diag_strategic" integer DEFAULT 0 NOT NULL,
	"score_relevance" integer DEFAULT 0 NOT NULL,
	"score_scale" integer DEFAULT 0 NOT NULL,
	"score_exposure" integer DEFAULT 0 NOT NULL,
	"score_strategic" integer DEFAULT 0 NOT NULL,
	"account_score" integer DEFAULT 0 NOT NULL,
	"missing_criteria" integer DEFAULT 12 NOT NULL,
	"tier" "abm_tier" DEFAULT 'NONE' NOT NULL,
	"tier_reason" text,
	"abm_status" "abm_status" DEFAULT 'POR_INVESTIGAR' NOT NULL,
	"abm_active" boolean DEFAULT false NOT NULL,
	"abm_activated_at" timestamp with time zone,
	"engagement_level" text DEFAULT 'Bajo' NOT NULL,
	"coverage" real DEFAULT 0 NOT NULL,
	"last_activity_at" timestamp with time zone,
	"research" jsonb,
	"notes" text,
	"owner_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "accounts_domain_unique" UNIQUE("domain")
);
--> statement-breakpoint
CREATE TABLE "activities" (
	"id" text PRIMARY KEY NOT NULL,
	"type" text NOT NULL,
	"outcome" text,
	"body" text,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"is_human_contact" boolean DEFAULT false NOT NULL,
	"contact_id" text,
	"account_id" text,
	"handoff_id" text,
	"user_id" text
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" text PRIMARY KEY NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" text,
	"action" text NOT NULL,
	"entity_type" text,
	"entity_id" text,
	"detail" jsonb,
	"ip" text
);
--> statement-breakpoint
CREATE TABLE "campaigns" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"subject" text NOT NULL,
	"preheader" text,
	"body" text NOT NULL,
	"cta_label" text,
	"cta_url" text,
	"utm_campaign" text NOT NULL,
	"audience" jsonb NOT NULL,
	"status" text DEFAULT 'BORRADOR' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone,
	"created_by" text,
	"stats" jsonb
);
--> statement-breakpoint
CREATE TABLE "contacts" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"job_title" text,
	"company" text,
	"phone" text,
	"company_type" text,
	"market" text,
	"business_need" text,
	"segment" text,
	"free_email" boolean DEFAULT false NOT NULL,
	"is_test" boolean DEFAULT false NOT NULL,
	"source" text DEFAULT 'inbound' NOT NULL,
	"buying_role" "buying_role",
	"contact_engagement" text,
	"account_id" text,
	"owner_id" text,
	"score_fit_form" integer DEFAULT 0 NOT NULL,
	"score_fit_diag" integer DEFAULT 0 NOT NULL,
	"score_fit" integer DEFAULT 0 NOT NULL,
	"score_engagement" integer DEFAULT 0 NOT NULL,
	"score_commercial" integer DEFAULT 0 NOT NULL,
	"lead_score" integer DEFAULT 0 NOT NULL,
	"icp_valid" boolean DEFAULT false NOT NULL,
	"commercial_intent" boolean DEFAULT false NOT NULL,
	"lifecycle" "lifecycle" DEFAULT 'LEAD' NOT NULL,
	"mql_at" timestamp with time zone,
	"sql_at" timestamp with time zone,
	"engagement_status" "engagement_status" DEFAULT 'ACTIVE' NOT NULL,
	"last_meaningful_engagement_at" timestamp with time zone,
	"inactive_at" timestamp with time zone,
	"active_workflow" text,
	"consent_at" timestamp with time zone,
	"privacy_policy_version" text,
	"marketing_opt_in" boolean DEFAULT false NOT NULL,
	"marketing_opt_in_at" timestamp with time zone,
	"content_preference" text DEFAULT 'todo' NOT NULL,
	"suppressed" boolean DEFAULT false NOT NULL,
	"suppressed_at" timestamp with time zone,
	"suppressed_reason" text,
	"unsubscribed_at" timestamp with time zone,
	"whatsapp_handoff" boolean DEFAULT false NOT NULL,
	"bounced" boolean DEFAULT false NOT NULL,
	"first_touch" jsonb,
	"last_touch" jsonb,
	"first_conversion_at" timestamp with time zone,
	"last_conversion_at" timestamp with time zone,
	"first_utm_source" text,
	"first_utm_medium" text,
	"first_utm_campaign" text,
	"first_utm_content" text,
	"last_utm_source" text,
	"last_utm_medium" text,
	"last_utm_campaign" text,
	"last_utm_content" text,
	"last_cta_id" text,
	"first_resource_id" text,
	"pref_token" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "contacts_email_unique" UNIQUE("email"),
	CONSTRAINT "contacts_pref_token_unique" UNIQUE("pref_token")
);
--> statement-breakpoint
CREATE TABLE "data_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"kind" text NOT NULL,
	"status" text DEFAULT 'ABIERTA' NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"responded_at" timestamp with time zone,
	"notes" text,
	"contact_id" text
);
--> statement-breakpoint
CREATE TABLE "diagnoses" (
	"id" text PRIMARY KEY NOT NULL,
	"contact_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"answers" jsonb NOT NULL,
	"maturity" jsonb NOT NULL,
	"gaps" integer NOT NULL,
	"fit_delta" integer NOT NULL,
	"commercial_delta" integer NOT NULL,
	"account_relevance" integer NOT NULL,
	"account_scale" integer NOT NULL,
	"account_exposure" integer NOT NULL,
	"account_strategic" integer NOT NULL,
	"account_total" integer NOT NULL,
	"intent_flags" jsonb NOT NULL,
	"critical" boolean NOT NULL,
	"commercial_intent" boolean NOT NULL,
	"opportunity" boolean NOT NULL,
	"routing" text NOT NULL,
	"next_step" text
);
--> statement-breakpoint
CREATE TABLE "email_messages" (
	"id" text PRIMARY KEY NOT NULL,
	"token" text NOT NULL,
	"contact_id" text,
	"to_email" text NOT NULL,
	"template_key" text,
	"workflow" text,
	"transactional" boolean DEFAULT false NOT NULL,
	"subject" text NOT NULL,
	"html" text NOT NULL,
	"text" text NOT NULL,
	"links" jsonb,
	"status" "email_status" DEFAULT 'QUEUED' NOT NULL,
	"error" text,
	"provider_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone,
	"first_click_at" timestamp with time zone,
	"clicks" integer DEFAULT 0 NOT NULL,
	"sent_by_id" text,
	"campaign_id" text,
	CONSTRAINT "email_messages_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "email_templates" (
	"key" text PRIMARY KEY NOT NULL,
	"workflow" text NOT NULL,
	"name" text NOT NULL,
	"kind" text NOT NULL,
	"transactional" boolean DEFAULT false NOT NULL,
	"day_offset" integer,
	"subject" text NOT NULL,
	"preheader" text,
	"body" text NOT NULL,
	"cta_label" text,
	"cta_url" text,
	"cta2_label" text,
	"cta2_url" text,
	"utm_campaign" text,
	"utm_content" text,
	"active" boolean DEFAULT true NOT NULL,
	"needs_review" boolean DEFAULT false NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" text
);
--> statement-breakpoint
CREATE TABLE "engine_runs" (
	"id" text PRIMARY KEY NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"trigger" text NOT NULL,
	"summary" jsonb,
	"error" text
);
--> statement-breakpoint
CREATE TABLE "enrollments" (
	"id" text PRIMARY KEY NOT NULL,
	"contact_id" text NOT NULL,
	"workflow" text NOT NULL,
	"status" "enrollment_status" DEFAULT 'ACTIVE' NOT NULL,
	"step" integer DEFAULT 0 NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"next_run_at" timestamp with time zone,
	"paused_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"exit_reason" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" text PRIMARY KEY NOT NULL,
	"type" text NOT NULL,
	"occurred_at" timestamp with time zone DEFAULT now() NOT NULL,
	"contact_id" text,
	"account_id" text,
	"source" text DEFAULT 'system' NOT NULL,
	"data" jsonb,
	"engagement_points" integer DEFAULT 0 NOT NULL,
	"commercial_points" integer DEFAULT 0 NOT NULL,
	"meaningful" boolean DEFAULT false NOT NULL,
	"dedupe_key" text,
	"user_id" text,
	CONSTRAINT "events_dedupe_key_unique" UNIQUE("dedupe_key")
);
--> statement-breakpoint
CREATE TABLE "handoffs" (
	"id" text PRIMARY KEY NOT NULL,
	"contact_id" text NOT NULL,
	"account_id" text,
	"trigger" text NOT NULL,
	"status" "handoff_status" DEFAULT 'SOLICITADA' NOT NULL,
	"is_demo" boolean DEFAULT true NOT NULL,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sla_due_at" timestamp with time zone NOT NULL,
	"reassign_due_at" timestamp with time zone NOT NULL,
	"first_contact_at" timestamp with time zone,
	"sla_met" boolean,
	"sla_alerted_at" timestamp with time zone,
	"reassign_alerted_at" timestamp with time zone,
	"attempts" integer DEFAULT 0 NOT NULL,
	"last_attempt_at" timestamp with time zone,
	"scheduled_for" timestamp with time zone,
	"meeting_url" text,
	"reminder_sent_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"no_show_at" timestamp with time zone,
	"closed_at" timestamp with time zone,
	"summary" jsonb,
	"discovery" jsonb,
	"notes" text,
	"owner_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "login_attempts" (
	"id" text PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"kind" text NOT NULL,
	"title" text NOT NULL,
	"body" text,
	"href" text,
	"user_id" text,
	"read_at" timestamp with time zone,
	"dedupe_key" text
);
--> statement-breakpoint
CREATE TABLE "opportunities" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"account_id" text,
	"contact_id" text,
	"stage" "opportunity_stage" DEFAULT 'DESCUBRIMIENTO' NOT NULL,
	"plan" text,
	"amount_usd" integer,
	"next_step" text NOT NULL,
	"next_step_at" timestamp with time zone NOT NULL,
	"loss_reason" text,
	"missing_features" jsonb,
	"source" text DEFAULT 'inbound' NOT NULL,
	"owner_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"closed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"token_hash" text NOT NULL,
	"user_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ip" text,
	"user_agent" text,
	CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" text
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"title" text,
	"role" "role" DEFAULT 'LECTURA' NOT NULL,
	"password_hash" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"must_change_password" boolean DEFAULT true NOT NULL,
	"failed_logins" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone,
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contacts" ADD CONSTRAINT "contacts_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contacts" ADD CONSTRAINT "contacts_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diagnoses" ADD CONSTRAINT "diagnoses_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_messages" ADD CONSTRAINT "email_messages_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_messages" ADD CONSTRAINT "email_messages_sent_by_id_users_id_fk" FOREIGN KEY ("sent_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_messages" ADD CONSTRAINT "email_messages_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "handoffs" ADD CONSTRAINT "handoffs_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "handoffs" ADD CONSTRAINT "handoffs_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "handoffs" ADD CONSTRAINT "handoffs_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "accounts_score_idx" ON "accounts" USING btree ("account_score");--> statement-breakpoint
CREATE INDEX "accounts_tier_idx" ON "accounts" USING btree ("tier");--> statement-breakpoint
CREATE INDEX "activities_contact_idx" ON "activities" USING btree ("contact_id","at");--> statement-breakpoint
CREATE INDEX "activities_account_idx" ON "activities" USING btree ("account_id","at");--> statement-breakpoint
CREATE INDEX "audit_at_idx" ON "audit_log" USING btree ("at");--> statement-breakpoint
CREATE INDEX "audit_entity_idx" ON "audit_log" USING btree ("entity_type","entity_id");--> statement-breakpoint
CREATE INDEX "contacts_lifecycle_idx" ON "contacts" USING btree ("lifecycle");--> statement-breakpoint
CREATE INDEX "contacts_score_idx" ON "contacts" USING btree ("lead_score");--> statement-breakpoint
CREATE INDEX "contacts_created_idx" ON "contacts" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "contacts_account_idx" ON "contacts" USING btree ("account_id");--> statement-breakpoint
CREATE INDEX "diagnoses_contact_idx" ON "diagnoses" USING btree ("contact_id");--> statement-breakpoint
CREATE INDEX "emails_contact_idx" ON "email_messages" USING btree ("contact_id","created_at");--> statement-breakpoint
CREATE INDEX "emails_template_idx" ON "email_messages" USING btree ("template_key");--> statement-breakpoint
CREATE INDEX "emails_created_idx" ON "email_messages" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "enrollments_due_idx" ON "enrollments" USING btree ("status","next_run_at");--> statement-breakpoint
CREATE INDEX "enrollments_contact_idx" ON "enrollments" USING btree ("contact_id","workflow");--> statement-breakpoint
CREATE INDEX "events_type_idx" ON "events" USING btree ("type","occurred_at");--> statement-breakpoint
CREATE INDEX "events_contact_idx" ON "events" USING btree ("contact_id","occurred_at");--> statement-breakpoint
CREATE INDEX "handoffs_status_idx" ON "handoffs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "handoffs_requested_idx" ON "handoffs" USING btree ("requested_at");--> statement-breakpoint
CREATE INDEX "login_attempts_key_idx" ON "login_attempts" USING btree ("key","at");--> statement-breakpoint
CREATE UNIQUE INDEX "notifications_dedupe_idx" ON "notifications" USING btree ("dedupe_key");--> statement-breakpoint
CREATE INDEX "notifications_created_idx" ON "notifications" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "opps_stage_idx" ON "opportunities" USING btree ("stage");--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "sessions" USING btree ("user_id");