CREATE TABLE "library_entries" (
	"user_id" uuid NOT NULL,
	"title_id" uuid NOT NULL,
	"status" text NOT NULL,
	"progress" integer NOT NULL,
	"score" integer,
	"notes" text NOT NULL,
	"started_at" date,
	"finished_at" date,
	"added_at" timestamp (3) with time zone NOT NULL,
	"updated_at" timestamp (3) with time zone NOT NULL,
	CONSTRAINT "library_entries_user_id_title_id_pk" PRIMARY KEY("user_id","title_id"),
	CONSTRAINT "progress_not_negative" CHECK ("library_entries"."progress" >= 0),
	CONSTRAINT "score_from_1_to_10" CHECK ("library_entries"."score" between 1 and 10)
);
--> statement-breakpoint
CREATE TABLE "seasons" (
	"title_id" uuid NOT NULL,
	"number" integer NOT NULL,
	"name" text NOT NULL,
	"episodes" integer NOT NULL,
	CONSTRAINT "seasons_title_id_number_pk" PRIMARY KEY("title_id","number")
);
--> statement-breakpoint
CREATE TABLE "title_names" (
	"title_id" uuid NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "title_names_title_id_name_pk" PRIMARY KEY("title_id","name")
);
--> statement-breakpoint
CREATE TABLE "titles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"media_type" text NOT NULL,
	"poster_url" text,
	"ended" boolean NOT NULL,
	"tmdb_type" text,
	"tmdb_id" integer,
	"refreshed_at" timestamp (3) with time zone NOT NULL,
	CONSTRAINT "titles_tmdb_unique" UNIQUE("tmdb_type","tmdb_id")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "library_entries" ADD CONSTRAINT "library_entries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "library_entries" ADD CONSTRAINT "library_entries_title_id_titles_id_fk" FOREIGN KEY ("title_id") REFERENCES "public"."titles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seasons" ADD CONSTRAINT "seasons_title_id_titles_id_fk" FOREIGN KEY ("title_id") REFERENCES "public"."titles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "title_names" ADD CONSTRAINT "title_names_title_id_titles_id_fk" FOREIGN KEY ("title_id") REFERENCES "public"."titles"("id") ON DELETE cascade ON UPDATE no action;