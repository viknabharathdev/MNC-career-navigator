-- Run as the migration operator after creating three distinct users and applying pending migrations.
-- Replace the database, user names, and host pattern if they differ in your environment.
-- Use REQUIRE SSL when creating the users. Keep their passwords in backend secrets.
-- Use fresh principals after migration 011 and retire the pre-011 credentials.
GRANT SELECT ON career_navigator.catalogue_revision TO 'career_public'@'%';
GRANT SELECT ON career_navigator.catalogue_industries TO 'career_public'@'%';
GRANT SELECT ON career_navigator.departments TO 'career_public'@'%';
GRANT SELECT ON career_navigator.companies TO 'career_public'@'%';
GRANT SELECT ON career_navigator.company_locations TO 'career_public'@'%';
GRANT SELECT ON career_navigator.company_products TO 'career_public'@'%';
GRANT SELECT ON career_navigator.company_contacts TO 'career_public'@'%';
GRANT SELECT ON career_navigator.company_sources TO 'career_public'@'%';
GRANT SELECT ON career_navigator.data_sources TO 'career_public'@'%';
GRANT SELECT ON career_navigator.roles TO 'career_public'@'%';
GRANT SELECT ON career_navigator.role_details TO 'career_public'@'%';
GRANT SELECT ON career_navigator.skills TO 'career_public'@'%';
GRANT SELECT ON career_navigator.role_skills TO 'career_public'@'%';
GRANT SELECT ON career_navigator.resource_skills TO 'career_public'@'%';
GRANT SELECT ON career_navigator.learning_resources TO 'career_public'@'%';
GRANT SELECT ON career_navigator.company_roles TO 'career_public'@'%';
GRANT SELECT ON career_navigator.role_locations TO 'career_public'@'%';
GRANT SELECT ON career_navigator.salary_ranges TO 'career_public'@'%';
GRANT SELECT ON career_navigator.career_paths TO 'career_public'@'%';
GRANT SELECT ON career_navigator.programme_compensation TO 'career_public'@'%';

GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.student_accounts TO 'career_students'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.student_bookmarks TO 'career_students'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.student_sessions TO 'career_students'@'%';
GRANT SELECT, INSERT ON career_navigator.student_session_subjects TO 'career_students'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.student_challenges TO 'career_students'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.student_auth_limits TO 'career_students'@'%';

GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.admin_sessions TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.admin_challenges TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.admin_auth_limits TO 'career_admin'@'%';
GRANT SELECT ON career_navigator.student_admin_roster TO 'career_admin'@'%';
GRANT SELECT, DELETE ON career_navigator.student_session_subjects TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE ON career_navigator.catalogue_changes TO 'career_admin'@'%';
GRANT SELECT, INSERT ON career_navigator.admin_audit_log TO 'career_admin'@'%';
GRANT SELECT, UPDATE ON career_navigator.catalogue_revision TO 'career_admin'@'%';
GRANT INSERT ON career_navigator.industries TO 'career_admin'@'%';
GRANT INSERT ON career_navigator.industry_label_revisions TO 'career_admin'@'%';
GRANT SELECT ON career_navigator.catalogue_industries TO 'career_admin'@'%';
GRANT SELECT ON career_navigator.departments TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE ON career_navigator.companies TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE ON career_navigator.company_locations TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE ON career_navigator.data_sources TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE ON career_navigator.roles TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE ON career_navigator.skills TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE ON career_navigator.learning_resources TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE ON career_navigator.salary_ranges TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE ON career_navigator.programme_compensation TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.company_sources TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.role_details TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.role_skills TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.resource_skills TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.company_roles TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.role_locations TO 'career_admin'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON career_navigator.career_paths TO 'career_admin'@'%';
