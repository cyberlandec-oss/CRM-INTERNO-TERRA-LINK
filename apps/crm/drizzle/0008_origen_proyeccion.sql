ALTER TABLE "contacts" ADD COLUMN "origin_channel" text;--> statement-breakpoint
ALTER TABLE "opportunities" ADD COLUMN "expected_close_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "opportunities" ADD COLUMN "probability" integer;