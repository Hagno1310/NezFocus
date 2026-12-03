CREATE TABLE "user_daily_activity" (
	"user_id" bigint NOT NULL,
	"local_date" date NOT NULL,
	CONSTRAINT "user_daily_activity_user_id_local_date_pk" PRIMARY KEY("user_id","local_date")
);
--> statement-breakpoint
ALTER TABLE "user_daily_activity" ADD CONSTRAINT "user_daily_activity_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;