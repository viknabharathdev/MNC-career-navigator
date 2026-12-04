-- Company-wide career information. The source gives no individual office, years, degree or salary range.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('infosys-power-programmers', 'Infosys Power Programmers career path', 'https://www.infosys.com/careers/power-programmers.html', '2026-12-04', 'verified'),
  ('spring-rest-guide-source', 'Spring official REST service guide', 'https://github.com/spring-guides/gs-rest-service/blob/ac0745eea96edcd3a6233cddd4919e30e2c085d9/README.adoc', '2026-12-04', 'verified');

INSERT INTO departments (id, name) SELECT 'software-development', 'Software development'
WHERE NOT EXISTS (SELECT 1 FROM departments WHERE id='software-development');
INSERT INTO skills (id, name) SELECT 'java', 'Java' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='java');
INSERT INTO skills (id, name) SELECT 'spring-boot', 'Spring Boot' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='spring-boot');
INSERT INTO skills (id, name) SELECT 'microservices', 'Microservices' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='microservices');

INSERT INTO roles (id, name, department_id, description, experience, level_name, education, source_id) VALUES
  ('infosys-specialist-programmer', 'Specialist Programmer', 'software-development',
   'Explore the entry point of the Infosys Power Programmers career path. This team builds technical solutions for client projects and platforms.',
   'The programme describes graduate and experienced routes. It gives no minimum number of years for this path.',
   'Entry-level', 'The programme lists no universal degree requirement.', 'infosys-power-programmers');

INSERT INTO company_roles (company_id, role_id, source_id) VALUES
  ('infosys', 'infosys-specialist-programmer', 'infosys-power-programmers');
INSERT INTO role_details (role_id, detail_type, position_no, detail) VALUES
  ('infosys-specialist-programmer', 'responsibilities', 0, 'Build solutions for complex client projects and platforms.'),
  ('infosys-specialist-programmer', 'responsibilities', 1, 'Work across technologies in full-stack or specialised engineering tracks.'),
  ('infosys-specialist-programmer', 'softSkills', 0, 'Problem solving');
INSERT INTO role_skills (role_id, skill_id) VALUES
  ('infosys-specialist-programmer', 'java'), ('infosys-specialist-programmer', 'spring-boot'),
  ('infosys-specialist-programmer', 'microservices');
INSERT INTO career_paths (role_id, next_role, position_no) VALUES
  ('infosys-specialist-programmer', 'Senior Technologist', 0),
  ('infosys-specialist-programmer', 'Principal Technologist', 1),
  ('infosys-specialist-programmer', 'Distinguished Technologist', 2);
INSERT INTO learning_resources (id, title, provider, url, level_name, cost, certification, source_id)
SELECT 'spring-rest-guide', 'Building a RESTful Web Service', 'Spring Guides', url, 'Beginner', 'Free', 'No certificate', id
FROM data_sources WHERE id='spring-rest-guide-source';
INSERT INTO resource_skills (resource_id, skill_id) VALUES
  ('spring-rest-guide', 'java'), ('spring-rest-guide', 'spring-boot');
COMMIT;
