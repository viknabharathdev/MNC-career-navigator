-- Baseline 001. Load once into an empty MySQL 8 database with utf8mb4.
-- Explicit identifiers make the same curated catalog importable in local development.
CREATE TABLE data_sources (
  id VARCHAR(90) PRIMARY KEY,
  label VARCHAR(200) NOT NULL,
  url VARCHAR(500) NOT NULL,
  verified_at DATE,
  data_status VARCHAR(20) NOT NULL DEFAULT 'sample'
);
CREATE TABLE industries (
  id VARCHAR(90) PRIMARY KEY,
  name VARCHAR(160) UNIQUE
);
CREATE TABLE industry_label_revisions (
  industry_id VARCHAR(90) NOT NULL,
  version_no BIGINT NOT NULL,
  name VARCHAR(160) NOT NULL,
  PRIMARY KEY (industry_id,version_no),
  FOREIGN KEY (industry_id) REFERENCES industries(id)
);
CREATE VIEW catalogue_industries AS
  SELECT i.id, COALESCE(
    (SELECT l.name FROM industry_label_revisions l WHERE l.industry_id=i.id
      ORDER BY l.version_no DESC LIMIT 1), i.name
  ) AS name
  FROM industries i
  WHERE i.name IS NOT NULL OR EXISTS (
    SELECT 1 FROM industry_label_revisions l WHERE l.industry_id=i.id
  );
CREATE TABLE departments (
  id VARCHAR(90) PRIMARY KEY,
  name VARCHAR(160) NOT NULL UNIQUE
);
CREATE TABLE companies (
  id VARCHAR(90) PRIMARY KEY,
  name VARCHAR(160) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  industry_id VARCHAR(90) NOT NULL,
  classification VARCHAR(40) NOT NULL,
  founded INTEGER,
  headquarters VARCHAR(200),
  website VARCHAR(500) NOT NULL,
  linkedin VARCHAR(500),
  logo_png TEXT,
  data_status VARCHAR(20) NOT NULL DEFAULT 'sample',
  FOREIGN KEY (industry_id) REFERENCES industries(id)
);
CREATE TABLE company_sources (
  company_id VARCHAR(90) NOT NULL,
  source_id VARCHAR(90) NOT NULL,
  PRIMARY KEY (company_id,source_id),
  FOREIGN KEY (company_id) REFERENCES companies(id),
  FOREIGN KEY (source_id) REFERENCES data_sources(id)
);
CREATE TABLE company_products (
  company_id VARCHAR(90) NOT NULL,
  product VARCHAR(150) NOT NULL,
  PRIMARY KEY (company_id,product),
  FOREIGN KEY (company_id) REFERENCES companies(id)
);
CREATE TABLE company_contacts (
  company_id VARCHAR(90) NOT NULL,
  label VARCHAR(180) NOT NULL,
  url VARCHAR(500) NOT NULL,
  PRIMARY KEY (company_id,label),
  FOREIGN KEY (company_id) REFERENCES companies(id)
);
CREATE TABLE company_locations (
  id VARCHAR(90) PRIMARY KEY,
  company_id VARCHAR(90) NOT NULL,
  city VARCHAR(160) NOT NULL,
  district VARCHAR(160) NOT NULL,
  state VARCHAR(160) NOT NULL,
  country VARCHAR(100) NOT NULL,
  lat DECIMAL(9,6) CHECK (lat BETWEEN -90 AND 90),
  lng DECIMAL(9,6) CHECK (lng BETWEEN -180 AND 180),
  street_address VARCHAR(350),
  postal_code VARCHAR(24),
  address_source_id VARCHAR(90),
  coordinate_source_id VARCHAR(90),
  FOREIGN KEY (company_id) REFERENCES companies(id),
  UNIQUE (company_id,id),
  FOREIGN KEY (address_source_id) REFERENCES data_sources(id),
  FOREIGN KEY (coordinate_source_id) REFERENCES data_sources(id)
);
CREATE TABLE roles (
  id VARCHAR(90) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  department_id VARCHAR(90) NOT NULL,
  description TEXT NOT NULL,
  experience VARCHAR(200) NOT NULL,
  level_name VARCHAR(80) NOT NULL,
  education TEXT NOT NULL,
  source_id VARCHAR(90),
  FOREIGN KEY (department_id) REFERENCES departments(id),
  FOREIGN KEY (source_id) REFERENCES data_sources(id)
);
CREATE TABLE role_details (
  role_id VARCHAR(90) NOT NULL,
  detail_type VARCHAR(50) NOT NULL,
  position_no INTEGER NOT NULL,
  detail TEXT NOT NULL,
  PRIMARY KEY (role_id,detail_type,position_no),
  FOREIGN KEY (role_id) REFERENCES roles(id)
);
CREATE TABLE company_roles (
  company_id VARCHAR(90) NOT NULL,
  role_id VARCHAR(90) NOT NULL,
  source_id VARCHAR(90),
  FOREIGN KEY (source_id) REFERENCES data_sources(id),
  PRIMARY KEY (company_id,role_id),
  FOREIGN KEY (company_id) REFERENCES companies(id),
  FOREIGN KEY (role_id) REFERENCES roles(id)
);
CREATE TABLE role_locations (
  company_id VARCHAR(90) NOT NULL,
  role_id VARCHAR(90) NOT NULL,
  location_id VARCHAR(90) NOT NULL,
  source_id VARCHAR(90),
  PRIMARY KEY (company_id,role_id,location_id),
  FOREIGN KEY (company_id,role_id) REFERENCES company_roles(company_id,role_id),
  FOREIGN KEY (company_id,location_id) REFERENCES company_locations(company_id,id),
  FOREIGN KEY (source_id) REFERENCES data_sources(id)
);
CREATE TABLE salary_ranges (
  id VARCHAR(90) PRIMARY KEY,
  company_id VARCHAR(90) NOT NULL,
  role_id VARCHAR(90) NOT NULL,
  location_id VARCHAR(90) NOT NULL,
  min_amount DECIMAL(12,2) NOT NULL,
  max_amount DECIMAL(12,2) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  unit VARCHAR(30) NOT NULL,
  experience VARCHAR(200) NOT NULL,
  data_status VARCHAR(20) NOT NULL DEFAULT 'sample',
  source_id VARCHAR(90),
  evidence_kind VARCHAR(24) CHECK (evidence_kind IN ('employer-published', 'third-party-estimate')),
  published_at DATE,
  CHECK (min_amount >= 0 AND max_amount >= min_amount),
  FOREIGN KEY (company_id,role_id,location_id) REFERENCES role_locations(company_id,role_id,location_id),
  FOREIGN KEY (source_id) REFERENCES data_sources(id)
);
CREATE TABLE skills (
  id VARCHAR(90) PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE
);
CREATE TABLE role_skills (
  role_id VARCHAR(90) NOT NULL,
  skill_id VARCHAR(90) NOT NULL,
  PRIMARY KEY (role_id,skill_id),
  FOREIGN KEY (role_id) REFERENCES roles(id),
  FOREIGN KEY (skill_id) REFERENCES skills(id)
);
CREATE TABLE learning_resources (
  id VARCHAR(90) PRIMARY KEY,
  title VARCHAR(250) NOT NULL,
  provider VARCHAR(130) NOT NULL,
  url VARCHAR(500) NOT NULL,
  level_name VARCHAR(80) NOT NULL,
  cost VARCHAR(100) NOT NULL,
  certification VARCHAR(160) NOT NULL,
  source_id VARCHAR(90),
  FOREIGN KEY (source_id) REFERENCES data_sources(id)
);
CREATE TABLE resource_skills (
  resource_id VARCHAR(90) NOT NULL,
  skill_id VARCHAR(90) NOT NULL,
  PRIMARY KEY (resource_id,skill_id),
  FOREIGN KEY (resource_id) REFERENCES learning_resources(id),
  FOREIGN KEY (skill_id) REFERENCES skills(id)
);
CREATE TABLE career_paths (
  role_id VARCHAR(90) NOT NULL,
  next_role VARCHAR(150) NOT NULL,
  position_no INTEGER,
  PRIMARY KEY (role_id,next_role),
  FOREIGN KEY (role_id) REFERENCES roles(id)
);
CREATE INDEX ix_locations_country_state_city ON company_locations(country,state,city);
CREATE INDEX ix_locations_coords ON company_locations(lat,lng);
CREATE INDEX ix_salary_range ON salary_ranges(currency,unit,min_amount,max_amount);
CREATE INDEX ix_skill_lookup ON role_skills(skill_id,role_id);

CREATE TABLE programme_compensation (
  id VARCHAR(90) PRIMARY KEY,
  company_id VARCHAR(90) NOT NULL,
  role_id VARCHAR(90) NOT NULL,
  country VARCHAR(100) NOT NULL,
  qualification VARCHAR(90) NOT NULL,
  experience VARCHAR(200) NOT NULL,
  min_amount DECIMAL(12,2) NOT NULL,
  max_amount DECIMAL(12,2) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  unit VARCHAR(30) NOT NULL,
  source_id VARCHAR(90) NOT NULL,
  published_at DATE,
  CHECK (min_amount >= 0 AND max_amount >= min_amount),
  FOREIGN KEY (company_id,role_id) REFERENCES company_roles(company_id,role_id),
  FOREIGN KEY (source_id) REFERENCES data_sources(id)
);
CREATE TABLE student_accounts (
  id VARCHAR(100) PRIMARY KEY,
  provider_name VARCHAR(128) NOT NULL,
  display_name VARCHAR(80),
  consent_version VARCHAR(30) NOT NULL,
  consent_at BIGINT NOT NULL,
  deleting INTEGER NOT NULL DEFAULT 0
);
CREATE VIEW student_admin_roster AS
  SELECT id, consent_at, deleting FROM student_accounts;
CREATE TABLE student_session_subjects (
  subject VARCHAR(100) PRIMARY KEY,
  FOREIGN KEY (subject) REFERENCES student_accounts(id) ON DELETE CASCADE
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
  FOREIGN KEY (subject) REFERENCES student_accounts(id) ON DELETE CASCADE,
  CONSTRAINT fk_student_session_subject
    FOREIGN KEY (subject) REFERENCES student_session_subjects(subject) ON DELETE CASCADE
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
