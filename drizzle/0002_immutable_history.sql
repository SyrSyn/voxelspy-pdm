CREATE FUNCTION pdm_reject_history_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'PDM history is immutable; append a new record instead';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER pdm_revision_immutable BEFORE UPDATE OR DELETE ON pdm_revision FOR EACH ROW EXECUTE FUNCTION pdm_reject_history_change();
--> statement-breakpoint
CREATE TRIGGER pdm_review_immutable BEFORE UPDATE OR DELETE ON pdm_review FOR EACH ROW EXECUTE FUNCTION pdm_reject_history_change();
--> statement-breakpoint
CREATE TRIGGER pdm_comment_immutable BEFORE UPDATE OR DELETE ON pdm_comment FOR EACH ROW EXECUTE FUNCTION pdm_reject_history_change();
--> statement-breakpoint
CREATE TRIGGER pdm_audit_immutable BEFORE UPDATE OR DELETE ON audit_event FOR EACH ROW EXECUTE FUNCTION pdm_reject_history_change();
