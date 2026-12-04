// src/models/business.model.js
const { pool } = require('../config/db');

async function getBusinessById(businessId) {
  const { rows } = await pool.query(
    `SELECT
       id,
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
       created_at,
       updated_at
     FROM businesses
     WHERE id = $1
     LIMIT 1`,
    [businessId]
  );

  return rows[0] || null;
}

async function findPublicBusinessBySubdomain(subdomain) {
  const { rows } = await pool.query(
    `SELECT
       id,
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
       created_at,
       updated_at
     FROM businesses
     WHERE subdomain = $1
     LIMIT 1`,
    [subdomain]
  );

  return rows[0] || null;
}

async function updateBusiness(businessId, fields) {
  const allowedFields = [
    'name',
    'subdomain',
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
    'status',
    'is_configured',
    'opening_time',
    'closing_time',
  ];

  const entries = Object.entries(fields).filter(([key]) =>
    allowedFields.includes(key)
  );

  if (!entries.length) {
    return getBusinessById(businessId);
  }

  const setClauses = entries.map(
    ([key], index) => `${key} = $${index + 2}`
  );

  const values = entries.map(([, value]) => value);

  const query = `
    UPDATE businesses
    SET ${setClauses.join(', ')},
        updated_at = now()
    WHERE id = $1
    RETURNING
      id,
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
      created_at,
      updated_at;
  `;

  const { rows } = await pool.query(query, [businessId, ...values]);
  return rows[0] || null;
}

async function getBusinessContent(businessId) {
  const { rows } = await pool.query(
    `SELECT
       business_id,
       about_us,
       mission,
       vision,
       values,
       updated_at
     FROM business_content
     WHERE business_id = $1
     LIMIT 1`,
    [businessId]
  );

  return rows[0] || null;
}

async function upsertBusinessContent(businessId, content) {
  const { about_us, mission, vision, values } = content;

  const { rows } = await pool.query(
    `INSERT INTO business_content (business_id, about_us, mission, vision, values)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (business_id)
     DO UPDATE SET
       about_us = EXCLUDED.about_us,
       mission = EXCLUDED.mission,
       vision = EXCLUDED.vision,
       values = EXCLUDED.values,
       updated_at = now()
     RETURNING
       business_id,
       about_us,
       mission,
       vision,
       values,
       updated_at;`,
    [businessId, about_us ?? null, mission ?? null, vision ?? null, values ?? null]
  );

  return rows[0];
}

async function getPublicBusinessBySubdomain(subdomain) {
  const { rows } = await pool.query(
    `SELECT id, name, status
     FROM businesses
     WHERE subdomain = $1
     LIMIT 1`,
    [subdomain]
  );

  return rows[0] || null;
}

module.exports = {
  getBusinessById,
  findPublicBusinessBySubdomain,
  updateBusiness,
  getBusinessContent,
  upsertBusinessContent,
  getPublicBusinessBySubdomain,
};