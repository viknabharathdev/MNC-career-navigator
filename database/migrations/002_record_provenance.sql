-- Apply once to a database that already has baseline 001.
ALTER TABLE company_locations ADD COLUMN street_address VARCHAR(350);
ALTER TABLE company_locations ADD COLUMN postal_code VARCHAR(24);
ALTER TABLE company_locations ADD COLUMN address_source_id VARCHAR(90);
ALTER TABLE company_locations ADD FOREIGN KEY (address_source_id) REFERENCES data_sources(id);
ALTER TABLE company_locations ADD COLUMN coordinate_source_id VARCHAR(90);
ALTER TABLE company_locations ADD FOREIGN KEY (coordinate_source_id) REFERENCES data_sources(id);
ALTER TABLE roles ADD COLUMN source_id VARCHAR(90);
ALTER TABLE roles ADD FOREIGN KEY (source_id) REFERENCES data_sources(id);
ALTER TABLE role_locations ADD COLUMN source_id VARCHAR(90);
ALTER TABLE role_locations ADD FOREIGN KEY (source_id) REFERENCES data_sources(id);
ALTER TABLE learning_resources ADD COLUMN source_id VARCHAR(90);
ALTER TABLE learning_resources ADD FOREIGN KEY (source_id) REFERENCES data_sources(id);
