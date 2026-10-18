CREATE TABLE "consent_stats" (
	"day" text NOT NULL,
	"decision" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "visitors" (
	"id" text PRIMARY KEY NOT NULL,
	"contact_id" text,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"linked_at" timestamp with time zone,
	"first_touch" jsonb,
	"sessions" integer DEFAULT 0 NOT NULL,
	"pageviews" integer DEFAULT 0 NOT NULL,
	"device" text
);
--> statement-breakpoint
CREATE TABLE "web_events" (
	"id" text PRIMARY KEY NOT NULL,
	"visitor_id" text NOT NULL,
	"contact_id" text,
	"session_id" text NOT NULL,
	"type" text NOT NULL,
	"path" text NOT NULL,
	"page_group" text NOT NULL,
	"title" text,
	"referrer_host" text,
	"utms" jsonb,
	"seconds" integer,
	"scroll" integer,
	"data" jsonb,
	"occurred_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "web_first_seen_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "web_last_seen_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "web_sessions" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "web_pageviews" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "visitors" ADD CONSTRAINT "visitors_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "web_events" ADD CONSTRAINT "web_events_visitor_id_visitors_id_fk" FOREIGN KEY ("visitor_id") REFERENCES "public"."visitors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "web_events" ADD CONSTRAINT "web_events_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "consent_stats_pk" ON "consent_stats" USING btree ("day","decision");--> statement-breakpoint
CREATE INDEX "visitors_contact_idx" ON "visitors" USING btree ("contact_id");--> statement-breakpoint
CREATE INDEX "visitors_seen_idx" ON "visitors" USING btree ("last_seen_at");--> statement-breakpoint
CREATE INDEX "web_events_visitor_idx" ON "web_events" USING btree ("visitor_id","occurred_at");--> statement-breakpoint
CREATE INDEX "web_events_contact_idx" ON "web_events" USING btree ("contact_id","occurred_at");--> statement-breakpoint
CREATE INDEX "web_events_time_idx" ON "web_events" USING btree ("occurred_at");--> statement-breakpoint
CREATE INDEX "web_events_session_idx" ON "web_events" USING btree ("session_id");