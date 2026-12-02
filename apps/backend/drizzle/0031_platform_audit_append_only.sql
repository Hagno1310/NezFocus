-- REQ-ADMIN-06 AC3 (SRS 8.2): platform_audit_logs only grows. The app connects as the table's
-- owner (a superuser in the postgres image), which REVOKE cannot restrict, so a trigger refuses
-- UPDATE, DELETE and TRUNCATE for every role. Custom migration: keep it when regenerating the
-- generated ones (WORKFLOW 9).
CREATE FUNCTION platform_audit_logs_append_only() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'platform_audit_logs is append-only' USING ERRCODE = 'insufficient_privilege';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER platform_audit_logs_no_change
BEFORE UPDATE OR DELETE ON platform_audit_logs
FOR EACH ROW EXECUTE FUNCTION platform_audit_logs_append_only();
--> statement-breakpoint
CREATE TRIGGER platform_audit_logs_no_truncate
BEFORE TRUNCATE ON platform_audit_logs
FOR EACH STATEMENT EXECUTE FUNCTION platform_audit_logs_append_only();
