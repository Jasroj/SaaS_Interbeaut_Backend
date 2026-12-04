-- =========================================
-- RoViLi SaaS - INITIAL SEED DATA
-- =========================================

-- SUPERADMIN (sin business_id por constraint)
INSERT INTO users (
  id,
  business_id,
  role,
  first_name,
  last_name,
  email,
  password_hash,
  is_active,
  must_change_password
)
VALUES (
  uuid_generate_v4(),
  NULL,
  'SUPERADMIN',
  'Super',
  'Admin',
  'superadmin@interbeaut.com',
  '$2b$10$SmqTA4oj.is4eH9ThkQsBeGUx8AKUW.xL6EF.YX0KoxYJmSN2TNvS',
  true,
  false
)
ON CONFLICT (email) DO NOTHING;
