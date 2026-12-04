// src/models/products.model.js
const { pool } = require('../config/db');

async function listProducts(businessId, filters = {}) {
  let { search, active, sort = 'created_desc' } = filters;

  if (typeof search === 'string') {
    search = search.trim();
    if (search === '') {
      search = undefined;
    }
  } else {
    search = undefined;
  }

  let activeFilter;
  if (typeof active === 'boolean') {
    activeFilter = active;
  } else if (typeof active === 'string') {
    const lower = active.toLowerCase();
    if (lower === 'true') activeFilter = true;
    else if (lower === 'false') activeFilter = false;
  }

  const conditions = ['business_id = $1'];
  const params = [businessId];
  let idx = 2;

  if (search) {
    conditions.push(`(name ILIKE $${idx} OR description ILIKE $${idx})`);
    params.push(`%${search}%`);
    idx++;
  }

  if (typeof activeFilter === 'boolean') {
    conditions.push(`is_active = $${idx}`);
    params.push(activeFilter);
    idx++;
  }

  const where = `WHERE ${conditions.join(' AND ')}`;
  const orderBy = sort === 'name_asc' 
    ? 'ORDER BY name ASC' 
    : 'ORDER BY created_at DESC';

  const { rows } = await pool.query(
    `SELECT
       id,
       business_id,
       name,
       description,
       price,
       stock,
       is_active,
       created_at,
       updated_at
     FROM products
     ${where}
     ${orderBy}`,
    params
  );

  return rows;
}

async function createProduct(businessId, data) {
  const {
    name,
    description,
    price,
    stock = 0,
    is_active = true,
  } = data;

  const { rows } = await pool.query(
    `INSERT INTO products (
       business_id,
       name,
       description,
       price,
       stock,
       is_active
     ) VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING
       id,
       business_id,
       name,
       description,
       price,
       stock,
       is_active,
       created_at,
       updated_at`,
    [businessId, name, description ?? null, price, stock, is_active]
  );

  return rows[0];
}

async function getProductById(businessId, productId) {
  const { rows } = await pool.query(
    `SELECT
       id,
       business_id,
       name,
       description,
       price,
       stock,
       is_active,
       created_at,
       updated_at
     FROM products
     WHERE id = $1 AND business_id = $2
     LIMIT 1`,
    [productId, businessId]
  );

  return rows[0] || null;
}

async function updateProduct(businessId, productId, fields) {
  const allowedFields = ['name', 'description', 'price', 'stock', 'is_active'];

  const entries = Object.entries(fields).filter(([key]) =>
    allowedFields.includes(key)
  );

  if (!entries.length) {
    return getProductById(businessId, productId);
  }

  const setClauses = entries.map(
    ([key], index) => `${key} = $${index + 3}`
  );
  const values = entries.map(([, value]) => value);

  const query = `
    UPDATE products
    SET ${setClauses.join(', ')},
        updated_at = now()
    WHERE id = $1 AND business_id = $2
    RETURNING
       id,
       business_id,
       name,
       description,
       price,
       stock,
       is_active,
       created_at,
       updated_at;
  `;

  const { rows } = await pool.query(query, [productId, businessId, ...values]);
  return rows[0] || null;
}

async function getProductImages(productId) {
  const { rows } = await pool.query(
    `SELECT id, product_id, image_url
     FROM product_images
     WHERE product_id = $1
     ORDER BY id ASC`,
    [productId]
  );

  return rows;
}

async function getPublicProductDetail(businessId, productId) {
  const { rows } = await pool.query(
    `SELECT
       id,
       business_id,
       name,
       description,
       price,
       stock,
       is_active,
       created_at,
       updated_at
     FROM products
     WHERE business_id = $1
       AND id = $2
       AND is_active = true
     LIMIT 1`,
    [businessId, productId]
  );

  return rows[0] || null;
}

async function listPublicTopProducts(businessId) {
  const { rows } = await pool.query(
    `
    SELECT
      p.id,
      p.business_id,
      p.name,
      p.description,
      p.price,
      p.stock,
      p.is_active,
      p.created_at,
      p.updated_at,
      COALESCE(SUM(si.quantity), 0) AS total_sold
    FROM products p
    LEFT JOIN sale_items si
      ON si.product_id = p.id
     AND si.item_type = 'PRODUCT'
    WHERE p.business_id = $1
      AND p.is_active = true
    GROUP BY
      p.id,
      p.business_id,
      p.name,
      p.description,
      p.price,
      p.stock,
      p.is_active,
      p.created_at,
      p.updated_at
    ORDER BY total_sold DESC, p.name ASC
    `,
    [businessId]
  );

  return rows;
}

module.exports = {
  listProducts,
  createProduct,
  getProductById,
  updateProduct,
  getProductImages,
  getPublicProductDetail,
  listPublicTopProducts,
};
