const { pool } = require('../config/db');

async function findUserByEmail(email) {
  const { rows } = await pool.query(
    `SELECT id, business_id, role, first_name, last_name, email, password_hash, is_active, must_change_password
     FROM users
     WHERE email = $1
     LIMIT 1`,
    [email]
  );
  return rows[0] || null;
}

async function updateLastLogin(userId) {
  await pool.query(`UPDATE users SET last_login_at = now() WHERE id = $1`, [userId]);
}

async function findUserSafeById(userId) {
  const { rows } = await pool.query(
    `SELECT id, business_id, role, first_name, last_name, email, is_active, must_change_password, last_login_at
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [userId]
  );
  return rows[0] || null;
}

module.exports = {
  findUserByEmail,
  updateLastLogin,
  findUserSafeById,
};