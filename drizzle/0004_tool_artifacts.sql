CREATE TABLE "pdm_artifact_comment" (
	"id" uuid PRIMARY KEY NOT NULL,
	"artifact_id" uuid NOT NULL,
	"text" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pdm_artifact" (
	"id" uuid PRIMARY KEY NOT NULL,
	"project_id" uuid NOT NULL,
	"request_key" uuid NOT NULL,
	"revision_ids" jsonb NOT NULL,
	"kind" text NOT NULL,
	"tool" text NOT NULL,
	"schema_version" integer NOT NULL,
	"name" text NOT NULL,
	"mime" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"digest" text NOT NULL,
	"metadata" jsonb NOT NULL,
	"trust" jsonb NOT NULL,
	"object_key" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pdm_artifact_object_key_unique" UNIQUE("object_key"),
	CONSTRAINT "pdm_artifact_size_check" CHECK ("pdm_artifact"."size_bytes" > 0 AND "pdm_artifact"."size_bytes" <= 201326592),
	CONSTRAINT "pdm_artifact_version_check" CHECK ("pdm_artifact"."schema_version"=1),
	CONSTRAINT "pdm_artifact_digest_check" CHECK ("pdm_artifact"."digest" ~ '^[a-f0-9]{64}$')
);
--> statement-breakpoint
ALTER TABLE "pdm_artifact_comment" ADD CONSTRAINT "pdm_artifact_comment_artifact_id_pdm_artifact_id_fk" FOREIGN KEY ("artifact_id") REFERENCES "public"."pdm_artifact"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdm_artifact" ADD CONSTRAINT "pdm_artifact_project_id_pdm_project_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."pdm_project"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pdm_artifact_comment_idx" ON "pdm_artifact_comment" USING btree ("artifact_id","created_at","id");--> statement-breakpoint
CREATE UNIQUE INDEX "pdm_artifact_request_idx" ON "pdm_artifact" USING btree ("project_id","request_key");--> statement-breakpoint
CREATE INDEX "pdm_artifact_project_idx" ON "pdm_artifact" USING btree ("project_id","created_at","id");
--> statement-breakpoint
CREATE FUNCTION pdm_validate_artifact_sources() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE expected integer;
BEGIN
  expected := jsonb_array_length(NEW.revision_ids);
  IF expected NOT IN (1,2) THEN RAISE EXCEPTION 'Artifacts require one or two source revisions'; END IF;
  IF (SELECT count(DISTINCT r.id) FROM pdm_revision r WHERE r.project_id=NEW.project_id AND r.id IN (SELECT value::uuid FROM jsonb_array_elements_text(NEW.revision_ids))) <> expected THEN
    RAISE EXCEPTION 'Artifact sources must be distinct exact revisions in this project';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER pdm_artifact_sources BEFORE INSERT ON pdm_artifact FOR EACH ROW EXECUTE FUNCTION pdm_validate_artifact_sources();
--> statement-breakpoint
CREATE TRIGGER pdm_artifact_immutable BEFORE UPDATE OR DELETE ON pdm_artifact FOR EACH ROW EXECUTE FUNCTION pdm_reject_history_change();
CREATE TRIGGER pdm_artifact_comment_immutable BEFORE UPDATE OR DELETE ON pdm_artifact_comment FOR EACH ROW EXECUTE FUNCTION pdm_reject_history_change();
--> statement-breakpoint
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='voxelspy_pdm_app') THEN
    GRANT SELECT,INSERT ON pdm_artifact,pdm_artifact_comment TO voxelspy_pdm_app;
    REVOKE UPDATE,DELETE ON pdm_artifact,pdm_artifact_comment FROM voxelspy_pdm_app;
  END IF;
END $$;
