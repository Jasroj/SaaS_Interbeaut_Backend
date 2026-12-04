// src/models/staff.model.js
const { pool } = require('../config/db');

async function listStaff(businessId) {
  const { rows } = await pool.query(
    `SELECT
       s.id,
       s.business_id,
       s.full_name,
       s.position,
       s.specialty,
       s.phone,
       s.is_active,
       s.user_id,
       u.email AS user_email,
       u.role AS user_role,
       s.created_at,
       s.updated_at
     FROM staff s
     LEFT JOIN users u ON u.id = s.user_id
     WHERE s.business_id = $1
     ORDER BY s.full_name`,
    [businessId]
  );
  return rows;
}

async function createStaff(businessId, data) {
  const {
    full_name,
    position,
    specialty,
    phone,
    is_active = true,
    user_id = null,
  } = data;

  const { rows } = await pool.query(
    `INSERT INTO staff (
       business_id,
       full_name,
       position,
       specialty,
       phone,
       is_active,
       user_id
     ) VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING
       id,
       business_id,
       full_name,
       position,
       specialty,
       phone,
       is_active,
       user_id,
       created_at,
       updated_at`,
    [businessId, full_name, position, specialty ?? null, phone ?? null, is_active, user_id]
  );

  return rows[0];
}

async function getStaffById(businessId, staffId) {
  const { rows } = await pool.query(
    `SELECT
       id,
       business_id,
       full_name,
       position,
       specialty,
       phone,
       is_active,
       user_id,
       created_at,
       updated_at
     FROM staff
     WHERE id = $1 AND business_id = $2
     LIMIT 1`,
    [staffId, businessId]
  );

  return rows[0] || null;
}

async function updateStaff(businessId, staffId, fields) {
  const allowedFields = [
    'full_name',
    'position',
    'specialty',
    'phone',
    'is_active',
    'user_id',
  ];

  const entries = Object.entries(fields).filter(([key]) =>
    allowedFields.includes(key)
  );

  if (!entries.length) {
    return getStaffById(businessId, staffId);
  }

  const setClauses = entries.map(
    ([key], index) => `${key} = $${index + 3}`
  );
  const values = entries.map(([, value]) => value);

  const query = `
    UPDATE staff
    SET ${setClauses.join(', ')},
        updated_at = now()
    WHERE id = $1 AND business_id = $2
    RETURNING
       id,
       business_id,
       full_name,
       position,
       specialty,
       phone,
       is_active,
       user_id,
       created_at,
       updated_at;
  `;

  const { rows } = await pool.query(query, [staffId, businessId, ...values]);
  return rows[0] || null;
}

async function createUnavailability(businessId, staffId, data) {
  const { start_at, end_at, reason = null, created_by = null } = data;

  const { rows } = await pool.query(
    `INSERT INTO staff_unavailability (
       business_id, staff_id, start_at, end_at, reason, created_by
     ) VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING
       id,
       business_id,
       staff_id,
       start_at,
       end_at,
       reason,
       created_by,
       created_at`,
    [businessId, staffId, start_at, end_at, reason, created_by]
  );

  return rows[0];
}

async function listUnavailability(businessId, staffId, { from, to } = {}) {
  const conditions = ['business_id = $1', 'staff_id = $2'];
  const params = [businessId, staffId];
  let idx = 3;

  if (from && to) {
    conditions.push(
      `tstzrange(start_at, end_at, '[)') && tstzrange($${idx++}, $${idx++}, '[)')`
    );
    params.push(from, to);
  }

  const { rows } = await pool.query(
    `SELECT
       id,
       business_id,
       staff_id,
       start_at,
       end_at,
       reason,
       created_by,
       created_at
     FROM staff_unavailability
     WHERE ${conditions.join(' AND ')}
     ORDER BY start_at ASC`,
    params
  );

  return rows;
}

async function listDistinctSpecialties(businessId) {
  const { rows } = await pool.query(
    `
    SELECT DISTINCT TRIM(specialty) AS specialty
    FROM staff
    WHERE business_id = $1
      AND position = 'PROFESSIONAL'
      AND is_active = true
      AND specialty IS NOT NULL
      AND TRIM(specialty) <> ''
    ORDER BY specialty ASC
    `,
    [businessId]
  );

  return rows.map((row) => row.specialty);
}

async function deleteUnavailability(businessId, unavailabilityId) {
  const { rows } = await pool.query(
    `DELETE FROM staff_unavailability
     WHERE id = $1 AND business_id = $2
     RETURNING id`,
    [unavailabilityId, businessId]
  );
  return rows[0] || null;
}

async function hasUnavailabilityOverlap(businessId, staffId, start_at, end_at) {
  const { rows } = await pool.query(
    `SELECT 1
     FROM staff_unavailability
     WHERE business_id = $1
       AND staff_id = $2
       AND tstzrange(start_at, end_at, '[)') && tstzrange($3, $4, '[)')
     LIMIT 1`,
    [businessId, staffId, start_at, end_at]
  );
  return rows.length > 0;
}

async function getFutureAppointmentsSummary(businessId, staffId) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM appointments
     WHERE business_id = $1
       AND professional_id = $2
       AND start_at > now()
       AND status IN ('PENDING', 'CONFIRMED')`,
    [businessId, staffId]
  );

  return {
    has_future_appointments: (rows[0]?.count || 0) > 0,
    future_appointments_count: rows[0]?.count || 0,
  };
}

module.exports = {
  listStaff,
  createStaff,
  getStaffById,
  updateStaff,
  createUnavailability,
  listUnavailability,
  listDistinctSpecialties,
  deleteUnavailability,
  hasUnavailabilityOverlap,
  getFutureAppointmentsSummary,
};
