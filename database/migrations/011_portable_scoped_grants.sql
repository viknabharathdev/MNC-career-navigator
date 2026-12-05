-- Apply with writers paused. DDL commits individually on MySQL and TiDB.
CREATE SQL SECURITY DEFINER VIEW student_admin_roster AS
  SELECT id, consent_at, deleting FROM student_accounts;

CREATE TABLE student_session_subjects (
  subject VARCHAR(100) PRIMARY KEY,
  FOREIGN KEY (subject) REFERENCES student_accounts(id) ON DELETE CASCADE
);
INSERT INTO student_session_subjects (subject) SELECT DISTINCT subject FROM student_sessions;
ALTER TABLE student_sessions ADD CONSTRAINT fk_student_session_subject
  FOREIGN KEY (subject) REFERENCES student_session_subjects(subject) ON DELETE CASCADE;

-- Seeded industries keep their original names. Published entries use the label history.
ALTER TABLE industries MODIFY COLUMN name VARCHAR(160) NULL;
CREATE TABLE industry_label_revisions (
  industry_id VARCHAR(90) NOT NULL,
  version_no BIGINT NOT NULL,
  name VARCHAR(160) NOT NULL,
  PRIMARY KEY (industry_id,version_no),
  FOREIGN KEY (industry_id) REFERENCES industries(id)
);
CREATE SQL SECURITY DEFINER VIEW catalogue_industries AS
  SELECT i.id, COALESCE(
    (SELECT l.name FROM industry_label_revisions l WHERE l.industry_id=i.id
      ORDER BY l.version_no DESC LIMIT 1), i.name
  ) AS name
  FROM industries i
  WHERE i.name IS NOT NULL OR EXISTS (
    SELECT 1 FROM industry_label_revisions l WHERE l.industry_id=i.id
  );
