CREATE TABLE student_accounts (
  id VARCHAR(100) PRIMARY KEY,
  provider_name VARCHAR(128) NOT NULL,
  display_name VARCHAR(80),
  consent_version VARCHAR(30) NOT NULL,
  consent_at BIGINT NOT NULL,
  deleting INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE student_bookmarks (
  student_id VARCHAR(100) NOT NULL,
  category VARCHAR(16) NOT NULL CHECK (category IN ('companies','roles','resources')),
  record_id VARCHAR(90) NOT NULL,
  saved_at BIGINT NOT NULL,
  PRIMARY KEY (student_id,category,record_id),
  FOREIGN KEY (student_id) REFERENCES student_accounts(id) ON DELETE CASCADE
);
CREATE TABLE student_sessions (
  digest CHAR(64) PRIMARY KEY,
  subject VARCHAR(100) NOT NULL,
  role_name VARCHAR(15) NOT NULL,
  expires_at BIGINT NOT NULL,
  FOREIGN KEY (subject) REFERENCES student_accounts(id) ON DELETE CASCADE
);
CREATE TABLE admin_sessions (
  digest CHAR(64) PRIMARY KEY,
  subject VARCHAR(100) NOT NULL,
  role_name VARCHAR(15) NOT NULL,
  expires_at BIGINT NOT NULL
);
CREATE TABLE student_challenges (
  digest CHAR(64) PRIMARY KEY,
  sealed_state TEXT NOT NULL,
  expires_at BIGINT NOT NULL,
  resend_at BIGINT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  busy INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE admin_challenges (
  digest CHAR(64) PRIMARY KEY,
  sealed_state TEXT NOT NULL,
  expires_at BIGINT NOT NULL,
  resend_at BIGINT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  busy INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE student_auth_limits (
  bucket CHAR(64) PRIMARY KEY,
  used INTEGER NOT NULL,
  expires_at BIGINT NOT NULL
);
CREATE TABLE admin_auth_limits (
  bucket CHAR(64) PRIMARY KEY,
  used INTEGER NOT NULL,
  expires_at BIGINT NOT NULL
);
