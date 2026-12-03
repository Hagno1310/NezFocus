ALTER TABLE "users" ADD COLUMN "suspended_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "suspended_until" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "suspension_reason" varchar(20);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "suspension_message" varchar(200);--> statement-breakpoint
ALTER TABLE "servers" ADD COLUMN "removed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_suspension_reason" CHECK ("users"."suspension_reason" IN ('spam', 'cheating', 'harassment', 'sensitive', 'scam', 'other', 'offensive_profile', 'impersonation'));