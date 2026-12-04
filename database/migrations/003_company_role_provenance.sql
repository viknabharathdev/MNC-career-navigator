-- Evidence that a company offers a career path, independent of office assignments.
ALTER TABLE company_roles ADD COLUMN source_id VARCHAR(90);
ALTER TABLE company_roles ADD FOREIGN KEY (source_id) REFERENCES data_sources(id);
ALTER TABLE career_paths ADD COLUMN position_no INTEGER;
