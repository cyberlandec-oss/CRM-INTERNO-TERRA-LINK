CREATE TABLE "trials" (
	"id" text PRIMARY KEY NOT NULL,
	"trial_ref" text NOT NULL,
	"contact_id" text NOT NULL,
	"handoff_id" text,
	"account_id" text,
	"decision" text NOT NULL,
	"reasons" jsonb NOT NULL,
	"profile" text,
	"focus_blocks" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"duration_days" integer,
	"status" text NOT NULL,
	"lead_score_at_decision" integer DEFAULT 0 NOT NULL,
	"tl_organization_id" text,
	"expires_at" timestamp with time zone,
	"provisioned_at" timestamp with time zone,
	"started_at" timestamp with time zone,
	"active_days" integer DEFAULT 0 NOT NULL,
	"milestones" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"extensions" integer DEFAULT 0 NOT NULL,
	"last_event_at" timestamp with time zone,
	"error" text,
	"attempts" integer DEFAULT 0 NOT NULL,
	"decided_by_id" text,
	"reject_reason" text,
	"sent" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"closed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "trials_trial_ref_unique" UNIQUE("trial_ref")
);
--> statement-breakpoint
ALTER TABLE "trials" ADD CONSTRAINT "trials_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trials" ADD CONSTRAINT "trials_handoff_id_handoffs_id_fk" FOREIGN KEY ("handoff_id") REFERENCES "public"."handoffs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trials" ADD CONSTRAINT "trials_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trials" ADD CONSTRAINT "trials_decided_by_id_users_id_fk" FOREIGN KEY ("decided_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "trials_status_idx" ON "trials" USING btree ("status");--> statement-breakpoint
CREATE INDEX "trials_contact_idx" ON "trials" USING btree ("contact_id");--> statement-breakpoint
CREATE INDEX "trials_created_idx" ON "trials" USING btree ("created_at");