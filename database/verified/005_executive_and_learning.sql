-- Company-wide leadership and publisher learning references reviewed 2026-12-04.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('infosys-ceo-biography', 'Infosys CEO and Managing Director profile', 'https://www.infosys.com/about/management-profiles/salil-parekh.html', '2026-12-04', 'verified'),
  ('react-quick-start-source', 'Official React Quick Start', 'https://github.com/reactjs/react.dev/blob/e0ec287ec7c47ea3c1ae5089b47ed4760a27de9b/src/content/learn/index.md', '2026-12-04', 'verified'),
  ('node-http-source', 'Official Node.js HTTP documentation', 'https://github.com/nodejs/node/blob/42a47bafb51ed21764cd8158cf2a740637713c4b/doc/api/http.md', '2026-12-04', 'verified');

INSERT INTO departments (id, name) SELECT 'executive-leadership', 'Executive leadership'
WHERE NOT EXISTS (SELECT 1 FROM departments WHERE id='executive-leadership');

INSERT INTO roles (id, name, department_id, description, experience, level_name, education, source_id) VALUES
  ('infosys-ceo', 'Chief Executive Officer and Managing Director', 'executive-leadership',
   'The CEO and Managing Director sets Infosys strategy and develops its leadership team to put that strategy into practice.',
   'Not publicly available', 'Executive', 'Not publicly available', 'infosys-ceo-biography');

INSERT INTO company_roles (company_id, role_id, source_id) VALUES
  ('infosys', 'infosys-ceo', 'infosys-ceo-biography');

INSERT INTO role_details (role_id, detail_type, position_no, detail) VALUES
  ('infosys-ceo', 'responsibilities', 0, 'Set the company strategy and develop the leadership team responsible for execution.');

UPDATE roles SET education='Not publicly available'
WHERE id='infosys-specialist-programmer' AND source_id='infosys-power-programmers';

INSERT INTO skills (id, name) SELECT 'react', 'React' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='react');
INSERT INTO skills (id, name) SELECT 'nodejs', 'Node.js' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='nodejs');

INSERT INTO learning_resources (id, title, provider, url, level_name, cost, certification, source_id)
SELECT 'react-quick-start', 'React Quick Start', 'React', url, 'Beginner', 'Free', 'No certificate', id
FROM data_sources WHERE id='react-quick-start-source';
INSERT INTO learning_resources (id, title, provider, url, level_name, cost, certification, source_id)
SELECT 'node-http-reference', 'Node.js HTTP API', 'Node.js', url, 'Intermediate', 'Free', 'No certificate', id
FROM data_sources WHERE id='node-http-source';

INSERT INTO resource_skills (resource_id, skill_id) VALUES
  ('react-quick-start', 'react'), ('react-quick-start', 'javascript'), ('node-http-reference', 'nodejs');
COMMIT;
