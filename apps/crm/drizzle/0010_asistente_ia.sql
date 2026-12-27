ALTER TABLE "users" ADD COLUMN "assistant_key_hash" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "assistant_key_hint" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "assistant_key_created_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "assistant_key_last_used_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_assistant_key_hash_unique" UNIQUE("assistant_key_hash");