-- Corporate role profiles and publisher materials reviewed on 2026-12-04.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('infosys-cfo-biography', 'Infosys Group Chief Financial Officer profile', 'https://www.infosys.com/about/management-profiles/jayesh-sanghrajka.html', '2026-12-04', 'verified'),
  ('infosys-chro-biography', 'Infosys Chief Human Resources Officer profile', 'https://www.infosys.com/about/management-profiles/shaji-mathew.html', '2026-12-04', 'verified'),
  ('tcs-mba-hr-off-campus', 'TCS closed MBA HR programme for the 2024 and 2025 cohorts', 'https://www.tcs.com/careers/india/tcs-mba-hr-off-campus-hiring', '2026-12-04', 'verified'),
  ('ms-cloud-concepts-source', 'Microsoft Learn cloud concepts training path', 'https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/', '2026-12-04', 'verified'),
  ('coursera-google-data-source', 'Google Data Analytics Professional Certificate on Coursera', 'https://www.coursera.org/professional-certificates/google-data-analytics', '2026-12-04', 'verified'),
  ('fcc-rpg-step-source', 'freeCodeCamp official JavaScript project curriculum', 'https://github.com/freeCodeCamp/freeCodeCamp/blob/a801d503bc91dcae1860ca7a24db06c9c2fec726/curriculum/challenges/english/blocks/learn-basic-javascript-by-building-a-role-playing-game/5d5a813321b9e3db6c106a46.md', '2026-12-04', 'verified'),
  ('aws-cdk-source', 'AWS official Cloud Development Kit guide', 'https://github.com/aws/aws-cdk/blob/dc647e9d21f2feb25444a61ff1b775aaf433eb28/README.md', '2026-12-04', 'verified'),
  ('oracle-sql-examples-source', 'Oracle Database official SQL examples', 'https://github.com/oracle-samples/oracle-db-examples/blob/96cb227c621ed7a06429d9d61aebabcd00fb586e/sql/README.md', '2026-12-04', 'verified');

INSERT INTO departments (id, name) SELECT 'finance', 'Finance'
WHERE NOT EXISTS (SELECT 1 FROM departments WHERE id='finance');
INSERT INTO departments (id, name) SELECT 'human-resources', 'Human resources'
WHERE NOT EXISTS (SELECT 1 FROM departments WHERE id='human-resources');

INSERT INTO roles (id, name, department_id, description, experience, level_name, education, source_id) VALUES
  ('infosys-group-cfo', 'Group Chief Financial Officer', 'finance',
   'The Group CFO leads the global finance organisation and oversees financial and operational performance at Infosys.',
   'Not publicly available', 'Executive', 'Not publicly available', 'infosys-cfo-biography'),
  ('infosys-chro', 'Chief Human Resources Officer', 'human-resources',
   'The CHRO sets the Infosys human resources roadmap, drives strategy and puts organisational priorities into practice.',
   'Not publicly available', 'Executive', 'Not publicly available', 'infosys-chro-biography'),
  ('tcs-talent-acquisition', 'Talent Acquisition', 'human-resources',
   'The closed 2026 TCS MBA HR programme illustrates how its recruitment team plans for workforce needs and hires talent.',
   'Up to two years for this programme. TCS preferred prior or current recruitment experience.',
   'Entry-level', 'A full-time HR MBA, master’s degree, postgraduate diploma or equivalent in a qualifying HR discipline for the 2024 or 2025 cohort.',
   'tcs-mba-hr-off-campus');

INSERT INTO company_roles (company_id, role_id, source_id) VALUES
  ('infosys', 'infosys-group-cfo', 'infosys-cfo-biography'),
  ('infosys', 'infosys-chro', 'infosys-chro-biography'),
  ('tcs', 'tcs-talent-acquisition', 'tcs-mba-hr-off-campus');

INSERT INTO role_details (role_id, detail_type, position_no, detail) VALUES
  ('infosys-group-cfo', 'responsibilities', 0, 'Lead the global finance organisation.'),
  ('infosys-group-cfo', 'responsibilities', 1, 'Oversee mergers and acquisitions.'),
  ('infosys-chro', 'responsibilities', 0, 'Set the HR roadmap and implement priorities aligned with the organisation’s strategy.'),
  ('tcs-talent-acquisition', 'responsibilities', 0, 'Plan for current and future workforce needs.'),
  ('tcs-talent-acquisition', 'responsibilities', 1, 'Identify, attract, engage and hire candidates.');

INSERT INTO skills (id, name) SELECT 'cloud-computing', 'Cloud computing'
WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='cloud-computing');
INSERT INTO skills (id, name) SELECT 'data-analysis', 'Data analysis'
WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='data-analysis');
INSERT INTO skills (id, name) SELECT 'spreadsheets', 'Spreadsheets'
WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='spreadsheets');

INSERT INTO learning_resources (id, title, provider, url, level_name, cost, certification, source_id) VALUES
  ('fcc-rpg-step', 'Build a Role Playing Game: Step 1', 'freeCodeCamp',
   (SELECT url FROM data_sources WHERE id='fcc-rpg-step-source'), 'Beginner', 'Free', 'No certificate', 'fcc-rpg-step-source'),
  ('aws-cdk-guide', 'AWS Cloud Development Kit: Getting started', 'AWS',
   (SELECT url FROM data_sources WHERE id='aws-cdk-source'), 'Intermediate', 'Free', 'No certificate', 'aws-cdk-source'),
  ('oracle-sql-examples', 'Oracle Database SQL examples', 'Oracle',
   (SELECT url FROM data_sources WHERE id='oracle-sql-examples-source'), 'Intermediate', 'Free', 'No certificate', 'oracle-sql-examples-source');

INSERT INTO learning_resources (id, title, provider, url, level_name, cost, certification, source_id)
SELECT 'ms-azure', 'Describe cloud concepts', 'Microsoft Learn', url, 'Beginner', 'Free', 'Certification exam separate', id
FROM data_sources WHERE id='ms-cloud-concepts-source'
  AND NOT EXISTS (SELECT 1 FROM learning_resources WHERE id='ms-azure');
INSERT INTO learning_resources (id, title, provider, url, level_name, cost, certification, source_id)
SELECT 'coursera-analysis', 'Google Data Analytics Professional Certificate', 'Coursera', url, 'Beginner', 'Paid', 'Certificate available', id
FROM data_sources WHERE id='coursera-google-data-source'
  AND NOT EXISTS (SELECT 1 FROM learning_resources WHERE id='coursera-analysis');

UPDATE learning_resources SET title='Introduction to Cloud Infrastructure: Describe cloud concepts',
  source_id='ms-cloud-concepts-source', url=(SELECT url FROM data_sources WHERE id='ms-cloud-concepts-source')
WHERE id='ms-azure';
UPDATE learning_resources SET source_id='coursera-google-data-source',
  url=(SELECT url FROM data_sources WHERE id='coursera-google-data-source')
WHERE id='coursera-analysis';

DELETE FROM resource_skills WHERE resource_id='ms-azure' AND skill_id='technology-strategy';

INSERT INTO resource_skills (resource_id, skill_id)
SELECT reviewed.resource_id, reviewed.skill_id
FROM (
  SELECT 'ms-azure' AS resource_id, 'cloud-computing' AS skill_id
  UNION ALL SELECT 'coursera-analysis', 'data-analysis'
  UNION ALL SELECT 'coursera-analysis', 'sql'
  UNION ALL SELECT 'coursera-analysis', 'spreadsheets'
  UNION ALL SELECT 'fcc-rpg-step', 'javascript'
  UNION ALL SELECT 'aws-cdk-guide', 'cloud-computing'
  UNION ALL SELECT 'oracle-sql-examples', 'sql'
) AS reviewed
WHERE NOT EXISTS (
  SELECT 1 FROM resource_skills AS existing
  WHERE existing.resource_id=reviewed.resource_id AND existing.skill_id=reviewed.skill_id
);

COMMIT;
