-- Reviewed employer postings, closed programmes and executive disclosures. Posting cities are distinct from office assignments.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('wipro-ceo-and-managing-director-source', 'Chief Executive Officer and Managing Director, Wipro employer source', 'https://www.wipro.com/leadership/srini-pallia/', '2026-12-04', 'verified'),
  ('accenture-global-cfo-source', 'Chief Financial Officer, Accenture employer source', 'https://www.accenture.com/en/about/leadership/angie-park', '2026-12-04', 'verified'),
  ('accenture-reinvention-officer-source', 'Chief Strategy and Reinvention Services Officer, Accenture employer source', 'https://www.accenture.com/en/about/leadership/manish-sharma', '2026-12-04', 'verified'),
  ('oracle-cloud-infrastructure-president-source', 'President, Oracle Cloud Infrastructure employer source', 'https://www.oracle.com/corporate/executives/mahesh-thiagarajan/', '2026-12-04', 'verified'),
  ('oracle-executive-chair-cto-source', 'Executive Chair and Chief Technology Officer, Oracle employer source', 'https://www.oracle.com/corporate/executives/larry-ellison/', '2026-12-04', 'verified'),
  ('sap-chief-financial-officer-source', 'Chief Financial Officer, SAP employer source', 'https://www.sap.com/about/company/leadership/dominik-asam.html', '2026-12-04', 'verified'),
  ('sap-product-experience-board-source', 'Executive Board Member, Product Experience and Advisory, SAP employer source', 'https://www.sap.com/about/company/leadership/muhammad-alam.html', '2026-12-04', 'verified'),
  ('adobe-chief-people-transformation-officer-source', 'Chief People and Transformation Officer, Adobe employer source', 'https://www.adobe.com/about-adobe/leaders/gloria-chen', '2026-12-04', 'verified'),
  ('hcltech-chief-technology-officer-source', 'Chief Technology Officer and Head of Ecosystems, HCLTech employer source', 'https://www.hcltech.com/leadership', '2026-12-04', 'verified'),
  ('hcltech-coo-corporate-functions-source', 'Chief Operating Officer, Corporate Functions, HCLTech employer source', 'https://www.hcltech.com/leadership', '2026-12-04', 'verified'),
  ('hcltech-chief-marketing-officer-source', 'Chief Marketing Officer, HCLTech employer source', 'https://www.hcltech.com/leadership', '2026-12-04', 'verified'),
  ('hcltech-software-president-source', 'President, HCLSoftware employer source', 'https://www.hcltech.com/leadership', '2026-12-04', 'verified'),
  ('hcltech-chief-information-officer-source', 'Chief Information Officer, HCLTech employer source', 'https://www.hcltech.com/leadership', '2026-12-04', 'verified'),
  ('tcs-global-cfo-source', 'Chief Financial Officer, Tata Consultancy Services employer source', 'https://www.tcs.com/who-we-are/leadership/samir-seksaria', '2026-12-04', 'verified'),
  ('tcs-global-chro-source', 'Chief Human Resources Officer, Tata Consultancy Services employer source', 'https://www.tcs.com/who-we-are/leadership/sudeep-kunnumal', '2026-12-04', 'verified'),
  ('amazon-aws-solutions-architect-source', 'Solutions Architect, AWS employer source', 'https://www.amazon.jobs/en/jobs/10418263/solutions-architect-del', '2026-12-05', 'verified'),
  ('amazon-payments-business-analyst-source', 'Business Analyst, Payments employer source', 'https://www.amazon.jobs/en/jobs/10593289/business-analyst-payments-business-analyst-payments', '2026-12-05', 'verified'),
  ('amazon-transport-business-analyst-source', 'Business Analyst, Transportation Operations employer source', 'https://www.amazon.jobs/en/jobs/10509964/business-analyst-roc-roc', '2026-12-05', 'verified'),
  ('amazon-aws-data-engineer-source', 'Data Engineer I, AWS Infrastructure Services employer source', 'https://www.amazon.jobs/en/jobs/10606861/data-engineer-i-data-engineer-i', '2026-12-05', 'verified'),
  ('amazon-operations-financial-analyst-source', 'Senior Financial Analyst, Operations Finance employer source', 'https://www.amazon.jobs/en/jobs/10589646/senior-financial-analyst', '2026-12-05', 'verified'),
  ('amazon-vizag-operations-manager-source', 'Operations Manager, Visakhapatnam employer source', 'https://www.amazon.jobs/en/jobs/10555915/operations-manager-operations-manager-vizag', '2026-12-05', 'verified'),
  ('amazon-quality-assurance-technician-source', 'Quality Assurance Technician I employer source', 'https://www.amazon.jobs/en/jobs/10595858/quality-assurance-tech-1', '2026-12-05', 'verified'),
  ('amazon-customer-service-software-engineer-source', 'Software Development Engineer, Customer Service employer source', 'https://www.amazon.jobs/en/jobs/10610616/software-development-engineer', '2026-12-05', 'verified');

INSERT INTO departments (id, name) SELECT 'cloud-computing', 'Cloud computing' WHERE NOT EXISTS (SELECT 1 FROM departments WHERE id='cloud-computing');
INSERT INTO departments (id, name) SELECT 'data-science', 'Data science' WHERE NOT EXISTS (SELECT 1 FROM departments WHERE id='data-science');
INSERT INTO departments (id, name) SELECT 'executive-leadership', 'Executive leadership' WHERE NOT EXISTS (SELECT 1 FROM departments WHERE id='executive-leadership');
INSERT INTO departments (id, name) SELECT 'finance', 'Finance' WHERE NOT EXISTS (SELECT 1 FROM departments WHERE id='finance');
INSERT INTO departments (id, name) SELECT 'human-resources', 'Human resources' WHERE NOT EXISTS (SELECT 1 FROM departments WHERE id='human-resources');
INSERT INTO departments (id, name) SELECT 'marketing', 'Marketing' WHERE NOT EXISTS (SELECT 1 FROM departments WHERE id='marketing');
INSERT INTO departments (id, name) SELECT 'operations', 'Operations' WHERE NOT EXISTS (SELECT 1 FROM departments WHERE id='operations');
INSERT INTO departments (id, name) SELECT 'product-management', 'Product management' WHERE NOT EXISTS (SELECT 1 FROM departments WHERE id='product-management');
INSERT INTO departments (id, name) SELECT 'software-development', 'Software development' WHERE NOT EXISTS (SELECT 1 FROM departments WHERE id='software-development');
INSERT INTO departments (id, name) SELECT 'technology-strategy', 'Technology strategy' WHERE NOT EXISTS (SELECT 1 FROM departments WHERE id='technology-strategy');

INSERT INTO skills (id, name) SELECT 'algorithms', 'Algorithms' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='algorithms');
INSERT INTO skills (id, name) SELECT 'cloud-computing', 'Cloud computing' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='cloud-computing');
INSERT INTO skills (id, name) SELECT 'cpp', 'C++' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='cpp');
INSERT INTO skills (id, name) SELECT 'data-analysis', 'Data analysis' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='data-analysis');
INSERT INTO skills (id, name) SELECT 'data-engineering', 'Data engineering' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='data-engineering');
INSERT INTO skills (id, name) SELECT 'data-structures', 'Data structures' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='data-structures');
INSERT INTO skills (id, name) SELECT 'financial-analysis', 'Financial analysis' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='financial-analysis');
INSERT INTO skills (id, name) SELECT 'java', 'Java' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='java');
INSERT INTO skills (id, name) SELECT 'leadership', 'Leadership' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='leadership');
INSERT INTO skills (id, name) SELECT 'process-improvement', 'Process improvement' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='process-improvement');
INSERT INTO skills (id, name) SELECT 'python', 'Python' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='python');
INSERT INTO skills (id, name) SELECT 'software-testing', 'Software testing' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='software-testing');
INSERT INTO skills (id, name) SELECT 'spreadsheets', 'Spreadsheets' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='spreadsheets');
INSERT INTO skills (id, name) SELECT 'sql', 'SQL' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='sql');
INSERT INTO skills (id, name) SELECT 'system-design', 'System design' WHERE NOT EXISTS (SELECT 1 FROM skills WHERE id='system-design');

INSERT INTO roles (id, name, department_id, description, experience, level_name, education, source_id) VALUES
  ('wipro-ceo-and-managing-director', 'Chief Executive Officer and Managing Director, Wipro', 'executive-leadership', 'Set Wipro’s business strategy and lead its global leadership team in executing it.', 'Not publicly available', 'Executive', 'Not publicly available', 'wipro-ceo-and-managing-director-source'),
  ('accenture-global-cfo', 'Chief Financial Officer, Accenture', 'finance', 'Lead global finance, including financial strategy, controller functions, tax, capital allocation, corporate development and investor engagement.', 'Not publicly available', 'Executive', 'Not publicly available', 'accenture-global-cfo-source'),
  ('accenture-reinvention-officer', 'Chief Strategy and Reinvention Services Officer, Accenture', 'executive-leadership', 'Lead Reinvention Services and coordinate capabilities across Accenture to address clients’ business transformation priorities.', 'Not publicly available', 'Executive', 'Not publicly available', 'accenture-reinvention-officer-source'),
  ('oracle-cloud-infrastructure-president', 'President, Oracle Cloud Infrastructure', 'cloud-computing', 'Lead development and operations for Oracle Cloud Infrastructure across compute, storage, networking, data centres and related services.', 'Not publicly available', 'Executive', 'Not publicly available', 'oracle-cloud-infrastructure-president-source'),
  ('oracle-executive-chair-cto', 'Executive Chair and Chief Technology Officer, Oracle', 'executive-leadership', 'Hold Oracle’s executive chair and Chief Technology Officer positions. The employer biography identifies both responsibilities.', 'Not publicly available', 'Executive', 'Not publicly available', 'oracle-executive-chair-cto-source'),
  ('sap-chief-financial-officer', 'Chief Financial Officer, SAP', 'finance', 'Serve on SAP’s Executive Board with responsibility for finance and administration.', 'Not publicly available', 'Executive', 'Not publicly available', 'sap-chief-financial-officer-source'),
  ('sap-product-experience-board', 'Executive Board Member, Product Experience and Advisory, SAP', 'product-management', 'Lead the Product Experience and Advisory Board area and guide AI adoption and product strategy across SAP’s portfolio.', 'Not publicly available', 'Executive', 'Not publicly available', 'sap-product-experience-board-source'),
  ('adobe-chief-people-transformation-officer', 'Chief People and Transformation Officer, Adobe', 'human-resources', 'Lead global people and workplace strategy and oversee corporate strategy, acquisitions, partnerships and new ventures.', 'Not publicly available', 'Executive', 'Not publicly available', 'adobe-chief-people-transformation-officer-source'),
  ('hcltech-chief-technology-officer', 'Chief Technology Officer and Head of Ecosystems, HCLTech', 'executive-leadership', 'Lead HCLTech’s technology strategy and ecosystem work across engineering, digital services and cloud.', 'Not publicly available', 'Executive', 'Not publicly available', 'hcltech-chief-technology-officer-source'),
  ('hcltech-coo-corporate-functions', 'Chief Operating Officer, Corporate Functions, HCLTech', 'operations', 'Oversee corporate functions including people, IT, marketing, risk, compliance and administration.', 'Not publicly available', 'Executive', 'Not publicly available', 'hcltech-coo-corporate-functions-source'),
  ('hcltech-chief-marketing-officer', 'Chief Marketing Officer, HCLTech', 'marketing', 'Develop the company’s global brand and oversee marketing that supports growth across service lines.', 'Not publicly available', 'Executive', 'Not publicly available', 'hcltech-chief-marketing-officer-source'),
  ('hcltech-software-president', 'President, HCLSoftware', 'product-management', 'Lead product, engineering, cloud operations, go-to-market strategy and shared functions for HCLTech’s software products division.', 'Not publicly available', 'Executive', 'Not publicly available', 'hcltech-software-president-source'),
  ('hcltech-chief-information-officer', 'Chief Information Officer, HCLTech', 'technology-strategy', 'Guide the internal technology systems, processes and operating models that support HCLTech’s business.', 'Not publicly available', 'Executive', 'Not publicly available', 'hcltech-chief-information-officer-source'),
  ('tcs-global-cfo', 'Chief Financial Officer, Tata Consultancy Services', 'finance', 'Guide finance operations, strategic planning and financial reporting at TCS.', 'Not publicly available', 'Executive', 'Not publicly available', 'tcs-global-cfo-source'),
  ('tcs-global-chro', 'Chief Human Resources Officer, Tata Consultancy Services', 'human-resources', 'Lead HR strategy, talent programmes and work on an inclusive culture across TCS.', 'Not publicly available', 'Executive', 'Not publicly available', 'tcs-global-chro-source'),
  ('amazon-aws-solutions-architect', 'Solutions Architect, AWS', 'cloud-computing', 'Help AWS customers design cloud solutions for technical and business requirements.', 'Six or more years in relevant technology domains and three or more years each in systems design and IT development or consulting.', 'Senior', 'Not publicly available in the minimum qualifications.', 'amazon-aws-solutions-architect-source'),
  ('amazon-payments-business-analyst', 'Business Analyst, Payments', 'data-science', 'Translate payments business requests into data requirements and analyses.', 'One or more years in data analytics or automation and one or more years in business analysis, operations planning or similar work.', 'Entry-level', 'Bachelor’s degree.', 'amazon-payments-business-analyst-source'),
  ('amazon-transport-business-analyst', 'Business Analyst, Transportation Operations', 'operations', 'Use data and operational measures to support transportation decisions.', 'Two or more years writing complex Excel VBA macros, plus experience gathering requirements and analysing metrics.', 'Mid-level', 'Bachelor’s degree or equivalent.', 'amazon-transport-business-analyst-source'),
  ('amazon-aws-data-engineer', 'Data Engineer I, AWS Infrastructure Services', 'data-science', 'Build and maintain data pipelines for infrastructure planning and operations.', 'Three or more years in data engineering, including experience with data modelling, warehousing, pipelines and scripting.', 'Mid-level', 'Not publicly available in the minimum qualifications.', 'amazon-aws-data-engineer-source'),
  ('amazon-operations-financial-analyst', 'Senior Financial Analyst, Operations Finance', 'finance', 'Analyse operational finances and improve finance processes through reporting and automation.', 'Three or more years in finance or related analysis, and four or more years with accounts payable or receivable, KPIs and process improvement.', 'Senior', 'Not publicly available in the minimum qualifications.', 'amazon-operations-financial-analyst-source'),
  ('amazon-vizag-operations-manager', 'Operations Manager, Visakhapatnam', 'operations', 'Manage staff and monitor performance in site operations.', 'One or more years managing employees and performance. Two years at Amazon is an alternative to the degree requirement.', 'Manager', 'Bachelor’s degree or equivalent, or the posting’s internal experience route.', 'amazon-vizag-operations-manager-source'),
  ('amazon-quality-assurance-technician', 'Quality Assurance Technician I', 'software-development', 'Test technology products and support quality checks for the engineering team.', 'The posting gives no minimum number of years. It requires knowledge of programming and computer science fundamentals.', 'Entry-level', 'Enrolled in or completed a bachelor’s degree or higher in computer science, computer engineering or a related field.', 'amazon-quality-assurance-technician-source'),
  ('amazon-customer-service-software-engineer', 'Software Development Engineer, Customer Service', 'software-development', 'Build software that supports Amazon’s customer service operations.', 'Three or more years of professional software development and at least two years in systems design or architecture.', 'Mid-level', 'Not publicly available in the minimum qualifications.', 'amazon-customer-service-software-engineer-source');

INSERT INTO company_roles (company_id, role_id, source_id) VALUES
  ('wipro', 'wipro-ceo-and-managing-director', 'wipro-ceo-and-managing-director-source'),
  ('accenture', 'accenture-global-cfo', 'accenture-global-cfo-source'),
  ('accenture', 'accenture-reinvention-officer', 'accenture-reinvention-officer-source'),
  ('oracle', 'oracle-cloud-infrastructure-president', 'oracle-cloud-infrastructure-president-source'),
  ('oracle', 'oracle-executive-chair-cto', 'oracle-executive-chair-cto-source'),
  ('sap', 'sap-chief-financial-officer', 'sap-chief-financial-officer-source'),
  ('sap', 'sap-product-experience-board', 'sap-product-experience-board-source'),
  ('adobe', 'adobe-chief-people-transformation-officer', 'adobe-chief-people-transformation-officer-source'),
  ('hcltech', 'hcltech-chief-technology-officer', 'hcltech-chief-technology-officer-source'),
  ('hcltech', 'hcltech-coo-corporate-functions', 'hcltech-coo-corporate-functions-source'),
  ('hcltech', 'hcltech-chief-marketing-officer', 'hcltech-chief-marketing-officer-source'),
  ('hcltech', 'hcltech-software-president', 'hcltech-software-president-source'),
  ('hcltech', 'hcltech-chief-information-officer', 'hcltech-chief-information-officer-source'),
  ('tcs', 'tcs-global-cfo', 'tcs-global-cfo-source'),
  ('tcs', 'tcs-global-chro', 'tcs-global-chro-source'),
  ('amazon', 'amazon-aws-solutions-architect', 'amazon-aws-solutions-architect-source'),
  ('amazon', 'amazon-payments-business-analyst', 'amazon-payments-business-analyst-source'),
  ('amazon', 'amazon-transport-business-analyst', 'amazon-transport-business-analyst-source'),
  ('amazon', 'amazon-aws-data-engineer', 'amazon-aws-data-engineer-source'),
  ('amazon', 'amazon-operations-financial-analyst', 'amazon-operations-financial-analyst-source'),
  ('amazon', 'amazon-vizag-operations-manager', 'amazon-vizag-operations-manager-source'),
  ('amazon', 'amazon-quality-assurance-technician', 'amazon-quality-assurance-technician-source'),
  ('amazon', 'amazon-customer-service-software-engineer', 'amazon-customer-service-software-engineer-source');

INSERT INTO role_details (role_id, detail_type, position_no, detail) VALUES
  ('wipro-ceo-and-managing-director', 'responsibilities', 0, 'Set Wipro’s business strategy and lead its global leadership team in executing it.'),
  ('accenture-global-cfo', 'responsibilities', 0, 'Lead global finance, including financial strategy, controller functions, tax, capital allocation, corporate development and investor engagement.'),
  ('accenture-reinvention-officer', 'responsibilities', 0, 'Lead Reinvention Services and coordinate capabilities across Accenture to address clients’ business transformation priorities.'),
  ('oracle-cloud-infrastructure-president', 'responsibilities', 0, 'Lead development and operations for Oracle Cloud Infrastructure across compute, storage, networking, data centres and related services.'),
  ('oracle-executive-chair-cto', 'responsibilities', 0, 'Hold Oracle’s executive chair and Chief Technology Officer positions. The employer biography identifies both responsibilities.'),
  ('sap-chief-financial-officer', 'responsibilities', 0, 'Serve on SAP’s Executive Board with responsibility for finance and administration.'),
  ('sap-product-experience-board', 'responsibilities', 0, 'Lead the Product Experience and Advisory Board area and guide AI adoption and product strategy across SAP’s portfolio.'),
  ('adobe-chief-people-transformation-officer', 'responsibilities', 0, 'Lead global people and workplace strategy and oversee corporate strategy, acquisitions, partnerships and new ventures.'),
  ('hcltech-chief-technology-officer', 'responsibilities', 0, 'Lead HCLTech’s technology strategy and ecosystem work across engineering, digital services and cloud.'),
  ('hcltech-coo-corporate-functions', 'responsibilities', 0, 'Oversee corporate functions including people, IT, marketing, risk, compliance and administration.'),
  ('hcltech-chief-marketing-officer', 'responsibilities', 0, 'Develop the company’s global brand and oversee marketing that supports growth across service lines.'),
  ('hcltech-software-president', 'responsibilities', 0, 'Lead product, engineering, cloud operations, go-to-market strategy and shared functions for HCLTech’s software products division.'),
  ('hcltech-chief-information-officer', 'responsibilities', 0, 'Guide the internal technology systems, processes and operating models that support HCLTech’s business.'),
  ('tcs-global-cfo', 'responsibilities', 0, 'Guide finance operations, strategic planning and financial reporting at TCS.'),
  ('tcs-global-chro', 'responsibilities', 0, 'Lead HR strategy, talent programmes and work on an inclusive culture across TCS.'),
  ('amazon-aws-solutions-architect', 'responsibilities', 0, 'Help AWS customers design cloud solutions for technical and business requirements.'),
  ('amazon-aws-solutions-architect', 'postingPlace', 0, 'Gurugram, Haryana, India'),
  ('amazon-aws-solutions-architect', 'publishedAt', 0, '2026-05-13'),
  ('amazon-payments-business-analyst', 'responsibilities', 0, 'Translate payments business requests into data requirements and analyses.'),
  ('amazon-payments-business-analyst', 'postingPlace', 0, 'Bengaluru, Karnataka, India'),
  ('amazon-payments-business-analyst', 'publishedAt', 0, '2026-10-30'),
  ('amazon-transport-business-analyst', 'responsibilities', 0, 'Use data and operational measures to support transportation decisions.'),
  ('amazon-transport-business-analyst', 'postingPlace', 0, 'Hyderabad, Telangana, India'),
  ('amazon-transport-business-analyst', 'publishedAt', 0, '2026-08-21'),
  ('amazon-aws-data-engineer', 'responsibilities', 0, 'Build and maintain data pipelines for infrastructure planning and operations.'),
  ('amazon-aws-data-engineer', 'postingPlace', 0, 'Bengaluru, Karnataka, India'),
  ('amazon-aws-data-engineer', 'publishedAt', 0, '2026-11-23'),
  ('amazon-operations-financial-analyst', 'responsibilities', 0, 'Analyse operational finances and improve finance processes through reporting and automation.'),
  ('amazon-operations-financial-analyst', 'postingPlace', 0, 'Bengaluru, Karnataka, India'),
  ('amazon-operations-financial-analyst', 'publishedAt', 0, '2026-10-27'),
  ('amazon-vizag-operations-manager', 'responsibilities', 0, 'Manage staff and monitor performance in site operations.'),
  ('amazon-vizag-operations-manager', 'postingPlace', 0, 'Visakhapatnam, Andhra Pradesh, India'),
  ('amazon-vizag-operations-manager', 'publishedAt', 0, '2026-09-22'),
  ('amazon-quality-assurance-technician', 'responsibilities', 0, 'Test technology products and support quality checks for the engineering team.'),
  ('amazon-quality-assurance-technician', 'postingPlace', 0, 'Bengaluru, Karnataka, India'),
  ('amazon-quality-assurance-technician', 'publishedAt', 0, '2026-11-13'),
  ('amazon-customer-service-software-engineer', 'responsibilities', 0, 'Build software that supports Amazon’s customer service operations.'),
  ('amazon-customer-service-software-engineer', 'postingPlace', 0, 'Hyderabad, Telangana, India'),
  ('amazon-customer-service-software-engineer', 'publishedAt', 0, '2026-11-20');

INSERT INTO role_skills (role_id, skill_id) VALUES
  ('amazon-aws-solutions-architect', 'cloud-computing'),
  ('amazon-aws-solutions-architect', 'system-design'),
  ('amazon-payments-business-analyst', 'sql'),
  ('amazon-payments-business-analyst', 'data-analysis'),
  ('amazon-payments-business-analyst', 'spreadsheets'),
  ('amazon-transport-business-analyst', 'data-analysis'),
  ('amazon-transport-business-analyst', 'spreadsheets'),
  ('amazon-aws-data-engineer', 'python'),
  ('amazon-aws-data-engineer', 'sql'),
  ('amazon-aws-data-engineer', 'data-engineering'),
  ('amazon-operations-financial-analyst', 'financial-analysis'),
  ('amazon-operations-financial-analyst', 'process-improvement'),
  ('amazon-vizag-operations-manager', 'leadership'),
  ('amazon-vizag-operations-manager', 'process-improvement'),
  ('amazon-quality-assurance-technician', 'software-testing'),
  ('amazon-quality-assurance-technician', 'cpp'),
  ('amazon-quality-assurance-technician', 'python'),
  ('amazon-quality-assurance-technician', 'java'),
  ('amazon-quality-assurance-technician', 'algorithms'),
  ('amazon-quality-assurance-technician', 'data-structures'),
  ('amazon-customer-service-software-engineer', 'system-design'),
  ('amazon-customer-service-software-engineer', 'software-testing');

COMMIT;
