const { pool } = require('../config/db');

const BUSINESS_UPDATABLE_FIELDS = [
  'name',
  'subdomain',
  'status',
  'legal_name',
  'phone',
  'email',
  'address',
  'primary_color',
  'secondary_color',
  'logo_url',
  'subscription_start',
  'subscription_end',
  'warning_days',
  'is_configured',
  'opening_time',
  'closing_time',
];

function buildUpdateSet(fields, startIndex = 1) {
  const entries = Object.entries(fields).filter(([, value]) => value !== undefined);
  const assignments = entries.map(([key], idx) => `${key} = $${startIndex + idx}`);
  const values = entries.map(([, value]) => value);
  return { assignments, values };
}

async function insertBusiness(payload) {
  const {
    name,
    subdomain,
    status = 'ACTIVE',
    legal_name = null,
    phone = null,
    email = null,
    address = null,
    primary_color = null,
    secondary_color = null,
    logo_url = null,
    subscription_start = null,
    subscription_end = null,
    warning_days = 5,
    is_configured = false,
    opening_time = null,
    closing_time = null,
  } = payload;

  const { rows } = await pool.query(
    `INSERT INTO businesses (
      name, subdomain, status, legal_name, phone, email, address,
      primary_color, secondary_color, logo_url,
      subscription_start, subscription_end, warning_days, opening_time, closing_time, is_configured
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
    RETURNING *`,
    [
      name,
      subdomain,
      status,
      legal_name,
      phone,
      email,
      address,
      primary_color,
      secondary_color,
      logo_url,
      subscription_start,
      subscription_end,
      warning_days,
      opening_time,
      closing_time,
      is_configured,
    ]
  );

  return rows[0] || null;
}

async function findBusinessBySubdomain(subdomain) {
  const { rows } = await pool.query(
    `SELECT id, name, subdomain, status
     FROM businesses
     WHERE subdomain = $1
     LIMIT 1`,
    [subdomain]
  );

  return rows[0] || null;
}

async function findBusinessBySubdomainExcludingId(subdomain, businessId) {
  const { rows } = await pool.query(
    `SELECT id, name, subdomain, status
     FROM businesses
     WHERE subdomain = $1
       AND id <> $2
     LIMIT 1`,
    [subdomain, businessId]
  );

  return rows[0] || null;
}

async function insertAdminUser(payload) {
  const {
    business_id,
    first_name,
    last_name,
    email,
    password_hash,
    is_active = true,
    must_change_password = true,
  } = payload;

  const { rows } = await pool.query(
    `INSERT INTO users (
      business_id, role, first_name, last_name, email, password_hash, is_active, must_change_password
    )
    VALUES ($1, 'ADMIN', $2, $3, $4, $5, $6, $7)
    RETURNING id, business_id, role, first_name, last_name, email, is_active, must_change_password, created_at`,
    [business_id, first_name, last_name, email, password_hash, is_active, must_change_password]
  );

  return rows[0] || null;
}

async function updateBusiness(businessId, payload) {
  const filtered = {};
  for (const field of BUSINESS_UPDATABLE_FIELDS) {
    if (payload[field] !== undefined) filtered[field] = payload[field];
  }

  const { assignments, values } = buildUpdateSet(filtered);
  if (assignments.length === 0) {
    return getBusinessById(businessId);
  }

  const { rows } = await pool.query(
    `UPDATE businesses
     SET ${assignments.join(', ')}, updated_at = now()
     WHERE id = $${values.length + 1}
     RETURNING *`,
    [...values, businessId]
  );

  return rows[0] || null;
}

async function updateBusinessStatus(businessId, status) {
  const { rows } = await pool.query(
    `UPDATE businesses
     SET status = $1, updated_at = now()
     WHERE id = $2
     RETURNING *`,
    [status, businessId]
  );

  return rows[0] || null;
}

async function getAllBusinesses() {
  const { rows } = await pool.query(
    `SELECT
      b.*,
      admin_user.id AS admin_user_id,
      admin_user.first_name AS admin_first_name,
      admin_user.last_name AS admin_last_name,
      admin_user.email AS admin_email,
      admin_user.is_active AS admin_is_active
    FROM businesses b
    LEFT JOIN LATERAL (
      SELECT id, first_name, last_name, email, is_active
      FROM users
      WHERE business_id = b.id
        AND role = 'ADMIN'
      ORDER BY created_at ASC
      LIMIT 1
    ) admin_user ON true
    ORDER BY b.created_at DESC`
  );

  return rows;
}

async function getBusinessById(businessId) {
  const { rows } = await pool.query(
    `SELECT
      b.*,
      (
        SELECT COUNT(*)::int
        FROM users u
        WHERE u.business_id = b.id
          AND u.role = 'ADMIN'
      ) AS admin_count
    FROM businesses b
    WHERE b.id = $1
    LIMIT 1`,
    [businessId]
  );

  return rows[0] || null;
}

async function updateSuperAdminProfile(superAdminId, payload) {
  const { assignments, values } = buildUpdateSet(
    {
      first_name: payload.first_name,
      last_name: payload.last_name,
      email: payload.email,
    },
    1
  );

  if (assignments.length === 0) return null;

  const { rows } = await pool.query(
    `UPDATE users
     SET ${assignments.join(', ')}, updated_at = now()
     WHERE id = $${values.length + 1}
       AND role = 'SUPERADMIN'
     RETURNING id, business_id, role, first_name, last_name, email, is_active, must_change_password, updated_at`,
    [...values, superAdminId]
  );

  return rows[0] || null;
}

async function resetAdminPassword(adminUserId, passwordHash, mustChangePassword = true) {
  const { rows } = await pool.query(
    `UPDATE users
     SET password_hash = $1, must_change_password = $2, updated_at = now()
     WHERE id = $3
       AND role = 'ADMIN'
     RETURNING id, business_id, role, first_name, last_name, email, is_active, must_change_password, updated_at`,
    [passwordHash, mustChangePassword, adminUserId]
  );

  return rows[0] || null;
}

async function updateAdminUser(adminUserId, payload) {
  const { assignments, values } = buildUpdateSet(
    {
      first_name: payload.first_name,
      last_name: payload.last_name,
      email: payload.email,
      is_active: payload.is_active,
      must_change_password: payload.must_change_password,
    },
    1
  );

  if (assignments.length === 0) return null;

  const { rows } = await pool.query(
    `UPDATE users
     SET ${assignments.join(', ')}, updated_at = now()
     WHERE id = $${values.length + 1}
       AND role = 'ADMIN'
     RETURNING id, business_id, role, first_name, last_name, email, is_active, must_change_password, updated_at`,
    [...values, adminUserId]
  );

  return rows[0] || null;
}

module.exports = {
  insertBusiness,
  findBusinessBySubdomain,
  findBusinessBySubdomainExcludingId,
  insertAdminUser,
  updateBusiness,
  updateBusinessStatus,
  getAllBusinesses,
  getBusinessById,
  updateSuperAdminProfile,
  resetAdminPassword,
  updateAdminUser,
};
