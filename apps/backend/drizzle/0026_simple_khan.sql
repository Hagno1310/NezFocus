CREATE TABLE "report_targets" (
	"id" bigint PRIMARY KEY NOT NULL,
	"case_no" integer GENERATED ALWAYS AS IDENTITY (sequence name "report_targets_case_no_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"server_id" bigint,
	"target_type" varchar(10) NOT NULL,
	"target_id" bigint NOT NULL,
	"channel_id" bigint,
	"subject_id" bigint,
	"admin_only" boolean DEFAULT false NOT NULL,
	"status" varchar(10) DEFAULT 'open' NOT NULL,
	"first_reported_at" timestamp with time zone DEFAULT now() NOT NULL,
	"handled_by" bigint,
	"handled_at" timestamp with time zone,
	"handled_via" varchar(10),
	"actions" jsonb,
	CONSTRAINT "report_targets_caseNo_unique" UNIQUE("case_no"),
	CONSTRAINT "report_targets_target_type" CHECK ("report_targets"."target_type" IN ('message', 'user', 'server')),
	CONSTRAINT "report_targets_status" CHECK ("report_targets"."status" IN ('open', 'actioned', 'dismissed')),
	CONSTRAINT "report_targets_handled_via" CHECK ("report_targets"."handled_via" IN ('reports', 'channel', 'admin')),
	CONSTRAINT "report_targets_message_has_channel" CHECK (("report_targets"."target_type" = 'message') = ("report_targets"."channel_id" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "reports" (
	"id" bigint PRIMARY KEY NOT NULL,
	"report_target_id" bigint NOT NULL,
	"reporter_id" bigint,
	"target_type" varchar(10) NOT NULL,
	"target_id" bigint NOT NULL,
	"server_id" bigint,
	"reason" varchar(20) NOT NULL,
	"description" varchar(500),
	"evidence" jsonb NOT NULL,
	"attachment_ids" bigint[] DEFAULT '{}' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reports_target_type" CHECK ("reports"."target_type" IN ('message', 'user', 'server')),
	CONSTRAINT "reports_reason" CHECK ("reports"."reason" IN ('spam', 'cheating', 'harassment', 'sensitive', 'scam', 'other', 'offensive_profile', 'impersonation'))
);
--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_report_target_id_report_targets_id_fk" FOREIGN KEY ("report_target_id") REFERENCES "public"."report_targets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_report_targets_open" ON "report_targets" USING btree ("target_type","target_id") WHERE "report_targets"."status" = 'open';--> statement-breakpoint
CREATE INDEX "idx_report_targets_queue" ON "report_targets" USING btree ("server_id","status","first_reported_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_reports_target_reporter" ON "reports" USING btree ("report_target_id","reporter_id");--> statement-breakpoint
CREATE INDEX "idx_reports_reporter_time" ON "reports" USING btree ("reporter_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_reports_attachments" ON "reports" USING gin ("attachment_ids");