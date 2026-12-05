-- Publisher and institution materials checked on 2026-12-04.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('cpython-tutorial-source', 'The Python Tutorial', 'https://github.com/python/cpython/blob/3.14/Doc/tutorial/index.rst', '2026-12-04', 'verified'),
  ('ibm-learn-java-source', 'Learn Java Programming', 'https://www.coursera.org/learn/learn-java-programming', '2026-12-04', 'verified'),
  ('spring-boot-started-source', 'Learn What You Can Do with Spring Boot', 'https://github.com/spring-guides/gs-spring-boot/blob/main/README.adoc', '2026-12-04', 'verified'),
  ('kernel-c-style-source', 'Linux Kernel Coding Style', 'https://github.com/torvalds/linux/blob/master/Documentation/process/coding-style.rst', '2026-12-04', 'verified'),
  ('ms-modern-cpp-source', 'Welcome Back to C++', 'https://learn.microsoft.com/en-us/cpp/cpp/welcome-back-to-cpp-modern-cpp?view=msvc-180', '2026-12-04', 'verified'),
  ('open-dsa-source', 'OpenDSA Interactive Textbooks', 'https://github.com/OpenDSA/OpenDSA', '2026-12-04', 'verified'),
  ('progit-branching-source', 'Basic Branching and Merging', 'https://github.com/progit/progit2/blob/main/book/03-git-branching/sections/basic-branching-and-merging.asc', '2026-12-04', 'verified'),
  ('github-actions-start-source', 'Quickstart for GitHub Actions', 'https://github.com/github/docs/blob/main/content/actions/get-started/quickstart.md', '2026-12-04', 'verified'),
  ('oracle-mysql-python-source', 'MySQL Connector/Python', 'https://github.com/mysql/mysql-connector-python', '2026-12-04', 'verified'),
  ('aws-sdk-guides-source', 'AWS SDK Code Examples', 'https://github.com/awsdocs/aws-doc-sdk-examples', '2026-12-04', 'verified'),
  ('docker-compose-examples-source', 'Awesome Compose Samples', 'https://github.com/docker/awesome-compose', '2026-12-04', 'verified'),
  ('kubernetes-basics-source', 'Learn Kubernetes Basics', 'https://github.com/kubernetes/website/blob/main/content/en/docs/tutorials/kubernetes-basics/_index.md', '2026-12-04', 'verified'),
  ('playwright-get-started-source', 'Installation and First Playwright Test', 'https://github.com/microsoft/playwright/blob/main/docs/src/intro-js.md', '2026-12-04', 'verified'),
  ('node-test-runner-source', 'Node.js Test Runner', 'https://nodejs.org/api/test.html', '2026-12-04', 'verified'),
  ('pandas-intro-tutorials-source', 'Getting Started Tutorials', 'https://github.com/pandas-dev/pandas/blob/main/doc/source/getting_started/intro_tutorials/index.rst', '2026-12-04', 'verified'),
  ('ms-ml-concepts-source', 'Introduction to Machine Learning Concepts', 'https://learn.microsoft.com/en-us/training/modules/fundamentals-machine-learning/', '2026-12-04', 'verified'),
  ('ms-genai-concepts-source', 'Introduction to Generative AI and Agents', 'https://learn.microsoft.com/en-us/training/modules/fundamentals-generative-ai/', '2026-12-04', 'verified'),
  ('ms-security-concepts-source', 'Introduction to Security, Compliance, and Identity Concepts', 'https://learn.microsoft.com/en-us/training/paths/describe-concepts-of-security-compliance-identity/', '2026-12-04', 'verified'),
  ('wharton-communication-source', 'Improving Communication Skills', 'https://www.coursera.org/learn/wharton-communication-skills', '2026-12-04', 'verified'),
  ('umich-leading-teams-source', 'Leading Teams', 'https://www.coursera.org/learn/leading-teams', '2026-12-04', 'verified'),
  ('react-thinking-source', 'Thinking in React', 'https://github.com/reactjs/react.dev/blob/main/src/content/learn/thinking-in-react.md', '2026-12-04', 'verified'),
  ('ms-rest-api-design-source', 'Best Practices for RESTful Web API Design', 'https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design', '2026-12-04', 'verified');

INSERT INTO skills (id, name) SELECT 'python', 'Python' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='python');
INSERT INTO skills (id, name) SELECT 'java', 'Java' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='java');
INSERT INTO skills (id, name) SELECT 'spring-boot', 'Spring Boot' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='spring-boot');
INSERT INTO skills (id, name) SELECT 'c', 'C' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='c');
INSERT INTO skills (id, name) SELECT 'cpp', 'C++' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='cpp');
INSERT INTO skills (id, name) SELECT 'data-structures', 'Data structures' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='data-structures');
INSERT INTO skills (id, name) SELECT 'algorithms', 'Algorithms' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='algorithms');
INSERT INTO skills (id, name) SELECT 'git', 'Git' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='git');
INSERT INTO skills (id, name) SELECT 'github', 'GitHub' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='github');
INSERT INTO skills (id, name) SELECT 'devops', 'DevOps' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='devops');
INSERT INTO skills (id, name) SELECT 'mysql', 'MySQL' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='mysql');
INSERT INTO skills (id, name) SELECT 'sql', 'SQL' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='sql');
INSERT INTO skills (id, name) SELECT 'cloud-computing', 'Cloud computing' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='cloud-computing');
INSERT INTO skills (id, name) SELECT 'docker', 'Docker' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='docker');
INSERT INTO skills (id, name) SELECT 'kubernetes', 'Kubernetes' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='kubernetes');
INSERT INTO skills (id, name) SELECT 'software-testing', 'Software testing' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='software-testing');
INSERT INTO skills (id, name) SELECT 'javascript', 'JavaScript' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='javascript');
INSERT INTO skills (id, name) SELECT 'nodejs', 'Node.js' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='nodejs');
INSERT INTO skills (id, name) SELECT 'data-analysis', 'Data analysis' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='data-analysis');
INSERT INTO skills (id, name) SELECT 'machine-learning', 'Machine learning' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='machine-learning');
INSERT INTO skills (id, name) SELECT 'artificial-intelligence', 'Artificial intelligence' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='artificial-intelligence');
INSERT INTO skills (id, name) SELECT 'cybersecurity', 'Cybersecurity' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='cybersecurity');
INSERT INTO skills (id, name) SELECT 'communication', 'Communication' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='communication');
INSERT INTO skills (id, name) SELECT 'leadership', 'Leadership' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='leadership');
INSERT INTO skills (id, name) SELECT 'react', 'React' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='react');
INSERT INTO skills (id, name) SELECT 'api-design', 'API design' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='api-design');

INSERT INTO learning_resources (id, title, provider, url, level_name, cost, certification, source_id) VALUES
  ('cpython-tutorial', 'The Python Tutorial', 'Python Software Foundation', 'https://github.com/python/cpython/blob/3.14/Doc/tutorial/index.rst', 'Beginner', 'Free', 'No certificate', 'cpython-tutorial-source'),
  ('ibm-learn-java', 'Learn Java Programming', 'IBM on Coursera', 'https://www.coursera.org/learn/learn-java-programming', 'Beginner', 'Paid certificate options', 'Certificate available', 'ibm-learn-java-source'),
  ('spring-boot-started', 'Learn What You Can Do with Spring Boot', 'Spring Guides', 'https://github.com/spring-guides/gs-spring-boot/blob/main/README.adoc', 'Beginner', 'Free', 'No certificate', 'spring-boot-started-source'),
  ('kernel-c-style', 'Linux Kernel Coding Style', 'Linux kernel project', 'https://github.com/torvalds/linux/blob/master/Documentation/process/coding-style.rst', 'Intermediate', 'Free', 'No certificate', 'kernel-c-style-source'),
  ('ms-modern-cpp', 'Welcome Back to C++', 'Microsoft Learn', 'https://learn.microsoft.com/en-us/cpp/cpp/welcome-back-to-cpp-modern-cpp?view=msvc-180', 'Intermediate', 'Free', 'No certificate', 'ms-modern-cpp-source'),
  ('open-dsa', 'OpenDSA Interactive Textbooks', 'OpenDSA', 'https://github.com/OpenDSA/OpenDSA', 'Beginner', 'Free', 'No certificate', 'open-dsa-source'),
  ('progit-branching', 'Basic Branching and Merging', 'Pro Git', 'https://github.com/progit/progit2/blob/main/book/03-git-branching/sections/basic-branching-and-merging.asc', 'Beginner', 'Free', 'No certificate', 'progit-branching-source'),
  ('github-actions-start', 'Quickstart for GitHub Actions', 'GitHub Docs', 'https://github.com/github/docs/blob/main/content/actions/get-started/quickstart.md', 'Beginner', 'Free', 'No certificate', 'github-actions-start-source'),
  ('oracle-mysql-python', 'MySQL Connector/Python', 'Oracle MySQL', 'https://github.com/mysql/mysql-connector-python', 'Intermediate', 'Free', 'No certificate', 'oracle-mysql-python-source'),
  ('aws-sdk-guides', 'AWS SDK Code Examples', 'AWS', 'https://github.com/awsdocs/aws-doc-sdk-examples', 'Intermediate', 'Free', 'No certificate', 'aws-sdk-guides-source'),
  ('docker-compose-examples', 'Awesome Compose Samples', 'Docker', 'https://github.com/docker/awesome-compose', 'Intermediate', 'Free', 'No certificate', 'docker-compose-examples-source'),
  ('kubernetes-basics', 'Learn Kubernetes Basics', 'Kubernetes project', 'https://github.com/kubernetes/website/blob/main/content/en/docs/tutorials/kubernetes-basics/_index.md', 'Beginner', 'Free', 'No certificate', 'kubernetes-basics-source'),
  ('playwright-get-started', 'Installation and First Playwright Test', 'Microsoft Playwright', 'https://github.com/microsoft/playwright/blob/main/docs/src/intro-js.md', 'Beginner', 'Free', 'No certificate', 'playwright-get-started-source'),
  ('node-test-runner', 'Node.js Test Runner', 'Node.js', 'https://nodejs.org/api/test.html', 'Intermediate', 'Free', 'No certificate', 'node-test-runner-source'),
  ('pandas-intro-tutorials', 'Getting Started Tutorials', 'pandas', 'https://github.com/pandas-dev/pandas/blob/main/doc/source/getting_started/intro_tutorials/index.rst', 'Beginner', 'Free', 'No certificate', 'pandas-intro-tutorials-source'),
  ('ms-ml-concepts', 'Introduction to Machine Learning Concepts', 'Microsoft Learn', 'https://learn.microsoft.com/en-us/training/modules/fundamentals-machine-learning/', 'Beginner', 'Free', 'No certificate', 'ms-ml-concepts-source'),
  ('ms-genai-concepts', 'Introduction to Generative AI and Agents', 'Microsoft Learn', 'https://learn.microsoft.com/en-us/training/modules/fundamentals-generative-ai/', 'Beginner', 'Free', 'No certificate', 'ms-genai-concepts-source'),
  ('ms-security-concepts', 'Introduction to Security, Compliance, and Identity Concepts', 'Microsoft Learn', 'https://learn.microsoft.com/en-us/training/paths/describe-concepts-of-security-compliance-identity/', 'Beginner', 'Free', 'Certification exam separate', 'ms-security-concepts-source'),
  ('wharton-communication', 'Improving Communication Skills', 'University of Pennsylvania on Coursera', 'https://www.coursera.org/learn/wharton-communication-skills', 'Beginner', 'Paid certificate options', 'Certificate available', 'wharton-communication-source'),
  ('umich-leading-teams', 'Leading Teams', 'University of Michigan on Coursera', 'https://www.coursera.org/learn/leading-teams', 'Beginner', 'Paid certificate options', 'Certificate available', 'umich-leading-teams-source'),
  ('react-thinking', 'Thinking in React', 'React', 'https://github.com/reactjs/react.dev/blob/main/src/content/learn/thinking-in-react.md', 'Beginner', 'Free', 'No certificate', 'react-thinking-source'),
  ('ms-rest-api-design', 'Best Practices for RESTful Web API Design', 'Microsoft Learn', 'https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design', 'Intermediate', 'Free', 'No certificate', 'ms-rest-api-design-source');

INSERT INTO resource_skills (resource_id, skill_id) VALUES
  ('cpython-tutorial', 'python'),
  ('ibm-learn-java', 'java'),
  ('spring-boot-started', 'java'),
  ('spring-boot-started', 'spring-boot'),
  ('kernel-c-style', 'c'),
  ('ms-modern-cpp', 'cpp'),
  ('open-dsa', 'data-structures'),
  ('open-dsa', 'algorithms'),
  ('progit-branching', 'git'),
  ('github-actions-start', 'github'),
  ('github-actions-start', 'devops'),
  ('oracle-mysql-python', 'mysql'),
  ('oracle-mysql-python', 'python'),
  ('oracle-mysql-python', 'sql'),
  ('aws-sdk-guides', 'cloud-computing'),
  ('docker-compose-examples', 'docker'),
  ('docker-compose-examples', 'devops'),
  ('kubernetes-basics', 'kubernetes'),
  ('kubernetes-basics', 'devops'),
  ('playwright-get-started', 'software-testing'),
  ('playwright-get-started', 'javascript'),
  ('node-test-runner', 'software-testing'),
  ('node-test-runner', 'nodejs'),
  ('pandas-intro-tutorials', 'data-analysis'),
  ('pandas-intro-tutorials', 'python'),
  ('ms-ml-concepts', 'machine-learning'),
  ('ms-genai-concepts', 'artificial-intelligence'),
  ('ms-security-concepts', 'cybersecurity'),
  ('wharton-communication', 'communication'),
  ('umich-leading-teams', 'leadership'),
  ('react-thinking', 'react'),
  ('react-thinking', 'javascript'),
  ('ms-rest-api-design', 'api-design');

COMMIT;
