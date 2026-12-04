// src/models/services.model.js
const { pool } = require('../config/db');

async function listCategories(businessId) {
  const { rows } = await pool.query(
    `SELECT id, business_id, name, required_specialty, created_at
     FROM service_categories
     WHERE business_id = $1
     ORDER BY name ASC`,
    [businessId]
  );
  return rows;
}

async function createCategory(businessId, { name, required_specialty }) {
  const { rows } = await pool.query(
    `INSERT INTO service_categories (business_id, name, required_specialty)
     VALUES ($1, $2, $3)
     RETURNING id, business_id, name, required_specialty, created_at`,
    [businessId, name, required_specialty]
  );
  return rows[0];
}

async function getCategoryById(businessId, categoryId) {
  const { rows } = await pool.query(
    `SELECT id, business_id, name, required_specialty, created_at
     FROM service_categories
     WHERE id = $1 AND business_id = $2
     LIMIT 1`,
    [categoryId, businessId]
  );

  return rows[0] || null;
}

async function updateCategory(businessId, categoryId, { name, required_specialty }) {
  const { rows } = await pool.query(
    `UPDATE service_categories
     SET name = $3,
         required_specialty = $4
     WHERE id = $1
       AND business_id = $2
     RETURNING id, business_id, name, required_specialty, created_at`,
    [categoryId, businessId, name, required_specialty]
  );

  return rows[0] || null;
}

async function listServices(businessId, { category_id, active, search, sort = 'created_desc' } = {}) {
  const conditions = ['s.business_id = $1'];
  const params = [businessId];
  let idx = 2;

  if (category_id) {
    conditions.push(`s.category_id = $${idx++}`);
    params.push(category_id);
  }

  if (active !== undefined) {
    conditions.push(`s.is_active = $${idx++}`);
    params.push(active);
  }

  if (search) {
    conditions.push(`(s.name ILIKE $${idx} OR s.description ILIKE $${idx})`);
    params.push(`%${search}%`);
    idx++;
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const orderBy = sort === 'name_asc'
      ? 'ORDER BY s.name ASC'
      : 'ORDER BY s.created_at DESC';

  const { rows } = await pool.query(
    `SELECT
       s.id,
       s.business_id,
       s.category_id,
       c.name AS category_name,
       s.name,
       s.description,
       s.duration_minutes,
       s.price,
       s.is_active,
       s.created_at,
       s.updated_at
     FROM services s
     JOIN service_categories c ON c.id = s.category_id
     ${where}
     ${orderBy}`,
    params
  );

  return rows;
}

async function createService(businessId, data) {
  const {
    category_id,
    name,
    description,
    duration_minutes,
    price,
    is_active = true,
  } = data;

  const { rows } = await pool.query(
    `INSERT INTO services (
       business_id,
       category_id,
       name,
       description,
       duration_minutes,
       price,
       is_active
     ) VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING
       id,
       business_id,
       category_id,
       name,
       description,
       duration_minutes,
       price,
       is_active,
       created_at,
       updated_at`,
    [
      businessId,
      category_id,
      name,
      description ?? null,
      duration_minutes,
      price,
      is_active,
    ]
  );

  return rows[0];
}

async function getServiceById(businessId, serviceId) {
  const { rows } = await pool.query(
    `SELECT
       id,
       business_id,
       category_id,
       name,
       description,
       duration_minutes,
       price,
       is_active,
       created_at,
       updated_at
     FROM services
     WHERE id = $1 AND business_id = $2
     LIMIT 1`,
    [serviceId, businessId]
  );

  return rows[0] || null;
}

async function updateService(businessId, serviceId, fields) {
  const allowedFields = [
    'category_id',
    'name',
    'description',
    'duration_minutes',
    'price',
    'is_active',
  ];

  const entries = Object.entries(fields).filter(([key]) =>
    allowedFields.includes(key)
  );

  if (!entries.length) {
    return getServiceById(businessId, serviceId);
  }

  const setClauses = entries.map(
    ([key], index) => `${key} = $${index + 3}`
  );
  const values = entries.map(([, value]) => value);

  const query = `
    UPDATE services
    SET ${setClauses.join(', ')},
        updated_at = now()
    WHERE id = $1
      AND business_id = $2
    RETURNING
      id,
      business_id,
      category_id,
      name,
      description,
      duration_minutes,
      price,
      is_active,
      created_at,
      updated_at;
  `;


  const { rows } = await pool.query(query, [serviceId, businessId, ...values]);
  return rows[0] || null;
}

async function getServiceImages(serviceId) {
  const { rows } = await pool.query(
    `SELECT id, service_id, image_url
     FROM service_images
     WHERE service_id = $1
     ORDER BY id ASC`,
    [serviceId]
  );

  return rows;
}

async function getPublicServiceDetail(businessId, serviceId) {
  const { rows } = await pool.query(
    `SELECT
       s.id,
       s.business_id,
       s.category_id,
       c.name AS category_name,
       s.name,
       s.description,
       s.duration_minutes,
       s.price,
       s.is_active,
       s.created_at,
       s.updated_at
     FROM services s
     JOIN service_categories c ON c.id = s.category_id
     WHERE s.business_id = $1
       AND s.id = $2
       AND s.is_active = true
     LIMIT 1`,
    [businessId, serviceId]
  );

  return rows[0] || null;
}

async function listPublicTopServices(businessId) {
  const { rows } = await pool.query(
    `
    SELECT
      s.id,
      s.business_id,
      s.category_id,
      c.name AS category_name,
      s.name,
      s.description,
      s.duration_minutes,
      s.price,
      s.is_active,
      s.created_at,
      s.updated_at,
      COUNT(a.id) AS total_requested
    FROM services s
    JOIN service_categories c
      ON c.id = s.category_id
    LEFT JOIN appointments a
      ON a.service_id = s.id
     AND a.business_id = s.business_id
     AND a.status IN ('PENDING', 'CONFIRMED', 'COMPLETED', 'NO_SHOW')
    WHERE s.business_id = $1
      AND s.is_active = true
    GROUP BY
      s.id,
      s.business_id,
      s.category_id,
      c.name,
      s.name,
      s.description,
      s.duration_minutes,
      s.price,
      s.is_active,
      s.created_at,
      s.updated_at
    ORDER BY total_requested DESC, s.name ASC
    `,
    [businessId]
  );

  return rows;
}

module.exports = {
  listCategories,
  createCategory,
  getCategoryById,
  updateCategory,
  listServices,
  createService,
  getServiceById,
  updateService,
  getServiceImages,
  getPublicServiceDetail,
  listPublicTopServices
};
