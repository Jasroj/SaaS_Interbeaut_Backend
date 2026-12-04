// src/config/db.js
const { Pool } = require('pg');
const { loadEnv } = require('./env');

const env = loadEnv();

const pool = new Pool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.name,
  user: env.db.user,
  password: env.db.password,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function dbHealthCheck() {
  const res = await pool.query('SELECT NOW() as now');
  return res.rows[0].now;
}

module.exports = { pool, dbHealthCheck };
