-- A published address can be listed before its specific pin is verified.
ALTER TABLE company_locations MODIFY lat DECIMAL(9,6) NULL, MODIFY lng DECIMAL(9,6) NULL;

-- National programme bands are never office-level salary_ranges.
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
  CHECK (min_amount >= 0 AND max_amount >= min_amount),
  FOREIGN KEY (company_id,role_id) REFERENCES company_roles(company_id,role_id),
  FOREIGN KEY (source_id) REFERENCES data_sources(id)
);
