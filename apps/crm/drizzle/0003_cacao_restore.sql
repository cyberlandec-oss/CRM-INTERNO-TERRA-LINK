ALTER TABLE "contacts" ADD COLUMN "traceability_status" text;--> statement-breakpoint
ALTER TABLE "diagnoses" ADD COLUMN "recommended_pilot" boolean DEFAULT false NOT NULL;