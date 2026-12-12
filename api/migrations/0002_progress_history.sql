CREATE TABLE "progress_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"title_id" uuid NOT NULL,
	"from_progress" integer NOT NULL,
	"to_progress" integer NOT NULL,
	"cause" text NOT NULL,
	"changed_at" timestamp (3) with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "progress_history" ADD CONSTRAINT "progress_history_user_id_title_id_library_entries_user_id_title_id_fk" FOREIGN KEY ("user_id","title_id") REFERENCES "public"."library_entries"("user_id","title_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "progress_history_by_user" ON "progress_history" USING btree ("user_id","changed_at");