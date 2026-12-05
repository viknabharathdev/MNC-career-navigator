-- Publisher-maintained learning materials opened and content-checked on 2026-12-04.
START TRANSACTION;
INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('mdn-guide-source', 'MDN JavaScript Guide source', 'https://github.com/mdn/content/blob/c44f591049bc129b356acb0a9ce281974c035113/files/en-us/web/javascript/guide/index.md', '2026-12-04', 'verified'),
  ('progit-basics-source', 'Pro Git book source', 'https://github.com/progit/progit2/blob/22d79cc780d75301e6ca72b4f550c1e5dc98f596/book/02-git-basics/sections/recording-changes.asc', '2026-12-04', 'verified'),
  ('postgres-sql-source', 'PostgreSQL SQL tutorial source', 'https://github.com/postgres/postgres/blob/f6ffbeda00e08c4c8ac8cf72173f84157491bfde/doc/src/sgml/query.sgml', '2026-12-04', 'verified');

INSERT INTO skills (id, name) SELECT 'javascript', 'JavaScript' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='javascript');
INSERT INTO skills (id, name) SELECT 'git', 'Git' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='git');
INSERT INTO skills (id, name) SELECT 'sql', 'SQL' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='sql');

UPDATE learning_resources SET url=(SELECT url FROM data_sources WHERE id='mdn-guide-source'),
  source_id='mdn-guide-source' WHERE id='mdn-js';
INSERT INTO learning_resources (id, title, provider, url, level_name, cost, certification, source_id)
SELECT 'mdn-js', 'JavaScript Guide', 'MDN Web Docs', url, 'Beginner', 'Free', 'No certificate', id
FROM data_sources WHERE id='mdn-guide-source' AND NOT EXISTS (SELECT 1 FROM learning_resources WHERE id='mdn-js');
INSERT INTO learning_resources (id, title, provider, url, level_name, cost, certification, source_id)
SELECT 'progit-basics', 'Recording Changes to the Repository', 'Pro Git', url, 'Beginner', 'Free', 'No certificate', id
FROM data_sources WHERE id='progit-basics-source';
INSERT INTO learning_resources (id, title, provider, url, level_name, cost, certification, source_id)
SELECT 'postgres-sql', 'The SQL Language', 'PostgreSQL Project', url, 'Beginner', 'Free', 'No certificate', id
FROM data_sources WHERE id='postgres-sql-source';

INSERT INTO resource_skills (resource_id, skill_id)
SELECT 'mdn-js', 'javascript' WHERE NOT EXISTS (SELECT 1 FROM resource_skills WHERE resource_id='mdn-js' AND skill_id='javascript');
INSERT INTO resource_skills (resource_id, skill_id) VALUES
  ('progit-basics', 'git'), ('postgres-sql', 'sql');
COMMIT;
