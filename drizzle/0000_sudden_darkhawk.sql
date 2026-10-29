CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_event" (
	"id" uuid PRIMARY KEY NOT NULL,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	"actor_type" varchar(64) NOT NULL,
	"actor_id" varchar(256),
	"action" varchar(128) NOT NULL,
	"subject_type" varchar(64) NOT NULL,
	"subject_id" varchar(256),
	"outcome" varchar(64),
	"request_id" varchar(128),
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "authorization_assignment" (
	"id" uuid PRIMARY KEY NOT NULL,
	"scope_kind" text NOT NULL,
	"scope_id" text NOT NULL,
	"user_id" text NOT NULL,
	"role_id" text NOT NULL,
	"created_at" timestamp (3) with time zone NOT NULL,
	CONSTRAINT "authorization_assignment_kind_check" CHECK ("authorization_assignment"."scope_kind" IN ('user','tenant'))
);
--> statement-breakpoint
CREATE TABLE "pdm_comment" (
	"id" uuid PRIMARY KEY NOT NULL,
	"review_id" uuid NOT NULL,
	"text" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "invitation" (
	"id" text PRIMARY KEY NOT NULL,
	"organization_id" text NOT NULL,
	"email" text NOT NULL,
	"role" text NOT NULL,
	"status" text NOT NULL,
	"inviter_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "member" (
	"id" text PRIMARY KEY NOT NULL,
	"organization_id" text NOT NULL,
	"user_id" text NOT NULL,
	"role" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "member_single_role_check" CHECK ("member"."role" IN ('owner','admin','member'))
);
--> statement-breakpoint
CREATE TABLE "organization" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"logo" text,
	"metadata" text,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "organization_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "pdm_project" (
	"id" uuid PRIMARY KEY NOT NULL,
	"workspace_id" text NOT NULL,
	"name" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"archived_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "pdm_review" (
	"id" uuid PRIMARY KEY NOT NULL,
	"project_id" uuid NOT NULL,
	"baseline_id" uuid NOT NULL,
	"candidate_id" uuid NOT NULL,
	"digest" text NOT NULL,
	"schema_version" integer NOT NULL,
	"evidence" jsonb NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pdm_review_version_check" CHECK ("pdm_review"."schema_version"=1)
);
--> statement-breakpoint
CREATE TABLE "pdm_revision" (
	"id" uuid PRIMARY KEY NOT NULL,
	"project_id" uuid NOT NULL,
	"parent_id" uuid,
	"request_key" uuid NOT NULL,
	"source_name" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"digest" text NOT NULL,
	"format" text NOT NULL,
	"provenance" jsonb NOT NULL,
	"object_key" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pdm_revision_object_key_unique" UNIQUE("object_key"),
	CONSTRAINT "pdm_revision_size_check" CHECK ("pdm_revision"."size_bytes" > 0 AND "pdm_revision"."size_bytes" <= 33554432),
	CONSTRAINT "pdm_revision_digest_check" CHECK ("pdm_revision"."digest" ~ '^[a-f0-9]{64}$')
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"active_organization_id" text,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdm_comment" ADD CONSTRAINT "pdm_comment_review_id_pdm_review_id_fk" FOREIGN KEY ("review_id") REFERENCES "public"."pdm_review"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invitation" ADD CONSTRAINT "invitation_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "member" ADD CONSTRAINT "member_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdm_project" ADD CONSTRAINT "pdm_project_workspace_id_organization_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."organization"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdm_review" ADD CONSTRAINT "pdm_review_project_id_pdm_project_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."pdm_project"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdm_review" ADD CONSTRAINT "pdm_review_baseline_id_pdm_revision_id_fk" FOREIGN KEY ("baseline_id") REFERENCES "public"."pdm_revision"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdm_review" ADD CONSTRAINT "pdm_review_candidate_id_pdm_revision_id_fk" FOREIGN KEY ("candidate_id") REFERENCES "public"."pdm_revision"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdm_revision" ADD CONSTRAINT "pdm_revision_project_id_pdm_project_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."pdm_project"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdm_revision" ADD CONSTRAINT "pdm_revision_parent_id_pdm_revision_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pdm_revision"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "account_provider_identity_idx" ON "account" USING btree ("provider_id","account_id");--> statement-breakpoint
CREATE INDEX "account_user_idx" ON "account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "audit_event_time_idx" ON "audit_event" USING btree ("created_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "audit_event_actor_idx" ON "audit_event" USING btree ("actor_type","actor_id","created_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "audit_event_subject_idx" ON "audit_event" USING btree ("subject_type","subject_id","created_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "audit_event_action_idx" ON "audit_event" USING btree ("action","created_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "authorization_assignment_exact_idx" ON "authorization_assignment" USING btree ("scope_kind","scope_id","user_id","role_id");--> statement-breakpoint
CREATE INDEX "authorization_assignment_scope_created_idx" ON "authorization_assignment" USING btree ("scope_kind","scope_id","created_at","id");--> statement-breakpoint
CREATE INDEX "pdm_comment_review_idx" ON "pdm_comment" USING btree ("review_id","created_at","id");--> statement-breakpoint
CREATE INDEX "invitation_org_status_idx" ON "invitation" USING btree ("organization_id","status","expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "member_organization_user_idx" ON "member" USING btree ("organization_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "member_single_owner_idx" ON "member" USING btree ("organization_id") WHERE "member"."role"='owner';--> statement-breakpoint
CREATE INDEX "member_user_created_idx" ON "member" USING btree ("user_id","created_at","id");--> statement-breakpoint
CREATE INDEX "member_org_created_idx" ON "member" USING btree ("organization_id","created_at","id");--> statement-breakpoint
CREATE INDEX "pdm_project_workspace_idx" ON "pdm_project" USING btree ("workspace_id","created_at","id");--> statement-breakpoint
CREATE INDEX "pdm_review_project_idx" ON "pdm_review" USING btree ("project_id","created_at","id");--> statement-breakpoint
CREATE UNIQUE INDEX "pdm_revision_request_idx" ON "pdm_revision" USING btree ("project_id","request_key");--> statement-breakpoint
CREATE INDEX "pdm_revision_project_idx" ON "pdm_revision" USING btree ("project_id","created_at","id");--> statement-breakpoint
CREATE INDEX "session_user_idx" ON "session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" USING btree ("identifier");