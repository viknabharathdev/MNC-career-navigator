CREATE TABLE catalogue_revision (
  id INTEGER PRIMARY KEY,
  version_no BIGINT NOT NULL
);
INSERT INTO catalogue_revision (id,version_no) VALUES (1,0);

CREATE TABLE catalogue_changes (
  id VARCHAR(36) PRIMARY KEY,
  label VARCHAR(160) NOT NULL,
  entries_json TEXT NOT NULL,
  status_name VARCHAR(16) NOT NULL CHECK (status_name IN ('draft','review','approved','published','rejected')),
  created_by VARCHAR(100) NOT NULL,
  reviewed_by VARCHAR(100),
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL,
  review_note VARCHAR(500)
);
CREATE INDEX ix_catalogue_changes_status ON catalogue_changes(status_name,updated_at);

CREATE TABLE admin_audit_log (
  id VARCHAR(36) PRIMARY KEY,
  actor_id VARCHAR(100) NOT NULL,
  actor_role VARCHAR(15) NOT NULL,
  action_name VARCHAR(40) NOT NULL,
  target_id VARCHAR(100),
  occurred_at BIGINT NOT NULL
);
CREATE INDEX ix_admin_audit_log_time ON admin_audit_log(occurred_at);
