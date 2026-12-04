// src/models/users.model.js
const { pool } = require('../config/db');

async function listBusinessUsers(businessId, { role, active }) {
  const conditions = ['business_id = $1'];
  const params = [businessId];
  let idx = 2;

  if (role) {
    conditions.push(`role = $${idx++}`);
    params.push(role);
  }

  if (typeof active === 'boolean') {
    conditions.push(`is_active = $${idx++}`);
    params.push(active);
  }

  const where = `WHERE ${conditions.join(' AND ')}`;

  const { rows } = await pool.query(
    `SELECT
       id,
       business_id,
       role,
       first_name,
       last_name,
       email,
       is_active,
       must_change_password,
       last_login_at,
       created_at,
       updated_at
     FROM users
     ${where}
     ORDER BY first_name, last_name`,
    params
  );

  return rows;
}

async function createBusinessUser(businessId, data) {
  const {
    role,
    first_name,
    last_name,
    email,
    password_hash,
    is_active = true,
    must_change_password = false,
  } = data;

  const { rows } = await pool.query(
    `INSERT INTO users (
       business_id,
       role,
       first_name,
       last_name,
       email,
       password_hash,
       is_active,
       must_change_password
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING
       id,
       business_id,
       role,
       first_name,
       last_name,
       email,
       is_active,
       must_change_password,
       last_login_at,
       created_at,
       updated_at`,
    [businessId, role, first_name, last_name, email, password_hash, is_active, must_change_password]
  );

  return rows[0];
}

async function findUserByIdAndBusiness(businessId, userId) {
  const { rows } = await pool.query(
    `SELECT
       id,
       business_id,
       role,
       first_name,
       last_name,
       email,
       is_active,
       must_change_password,
       last_login_at,
       password_hash,
       created_at,
       updated_at
     FROM users
     WHERE id = $1 AND business_id = $2
     LIMIT 1`,
    [userId, businessId]
  );

  return rows[0] || null;
}

async function updateBusinessUser(businessId, userId, fields) {
  const allowedFields = [
    'first_name',
    'last_name',
    'email',
    'is_active',
    'must_change_password',
  ];

  const entries = Object.entries(fields).filter(([key]) =>
    allowedFields.includes(key)
  );

  if (!entries.length) {
    return findUserByIdAndBusiness(businessId, userId);
  }

  const setClauses = entries.map(
    ([key], index) => `${key} = $${index + 3}`
  );
  const values = entries.map(([, value]) => value);

  const query = `
    UPDATE users
    SET ${setClauses.join(', ')},
        updated_at = now()
    WHERE id = $1 AND business_id = $2
    RETURNING
      id,
      business_id,
      role,
      first_name,
      last_name,
      email,
      is_active,
      must_change_password,
      last_login_at,
      created_at,
      updated_at;
  `;

  const { rows } = await pool.query(query, [userId, businessId, ...values]);
  return rows[0] || null;
}

async function updateUserPassword(businessId, userId, password_hash, must_change_password) {
  const { rows } = await pool.query(
    `UPDATE users
     SET password_hash = $3,
         must_change_password = $4,
         updated_at = now()
     WHERE id = $1 AND business_id = $2
     RETURNING
       id,
       business_id,
       role,
       first_name,
       last_name,
       email,
       is_active,
       must_change_password,
       last_login_at,
       created_at,
       updated_at`,
    [userId, businessId, password_hash, must_change_password]
  );

  return rows[0] || null;
}

// Para staff: buscar usuario RECEPTIONIST del negocio
async function findReceptionistUser(businessId, userId) {
  const { rows } = await pool.query(
    `SELECT
       id,
       business_id,
       role,
       first_name,
       last_name,
       email,
       is_active
     FROM users
     WHERE id = $1
       AND business_id = $2
       AND role = 'RECEPTIONIST'
     LIMIT 1`,
    [userId, businessId]
  );

  return rows[0] || null;
}

async function updateOwnProfile(userId, data) {
  const fields = [];
  const values = [];
  let idx = 1;

  if (data.first_name !== undefined) {
    fields.push(`first_name = $${idx++}`);
    values.push(data.first_name);
  }

  if (data.last_name !== undefined) {
    fields.push(`last_name = $${idx++}`);
    values.push(data.last_name);
  }

  if (data.email !== undefined) {
    fields.push(`email = $${idx++}`);
    values.push(data.email);
  }

  if (!fields.length) {
    const { rows } = await pool.query(
      `SELECT id, business_id, role, first_name, last_name, email, is_active, must_change_password, last_login_at
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [userId]
    );
    return rows[0] || null;
  }

  fields.push(`updated_at = now()`);
  values.push(userId);

  const { rows } = await pool.query(
    `UPDATE users
     SET ${fields.join(', ')}
     WHERE id = $${idx}
     RETURNING id, business_id, role, first_name, last_name, email, is_active, must_change_password, last_login_at`,
    values
  );

  return rows[0] || null;
}

async function findUserWithPasswordById(userId) {
  const { rows } = await pool.query(
    `SELECT id, business_id, role, first_name, last_name, email, password_hash, is_active, must_change_password
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [userId]
  );

  return rows[0] || null;
}

async function updateOwnPassword(userId, password_hash) {
  const { rows } = await pool.query(
    `UPDATE users
     SET password_hash = $1,
         must_change_password = false,
         updated_at = now()
     WHERE id = $2
     RETURNING id, business_id, role, first_name, last_name, email, is_active, must_change_password, last_login_at`,
    [password_hash, userId]
  );

  return rows[0] || null;
}

module.exports = {
  listBusinessUsers,
  createBusinessUser,
  findUserByIdAndBusiness,
  updateBusinessUser,
  updateUserPassword,
  findReceptionistUser,
  updateOwnProfile,
  findUserWithPasswordById,
  updateOwnPassword,
};

