// src/models/media.model.js
const { pool } = require('../config/db');

// ------------- BUSINESS (logo) -------------

async function setBusinessLogo({ businessId, url }) {
  const query = `
    UPDATE businesses
    SET logo_url = $2,
        updated_at = now()
    WHERE id = $1
    RETURNING id, logo_url
  `;
  const { rows } = await pool.query(query, [businessId, url]);
  return rows[0] || null;
}

async function getBusinessLogo({ businessId }) {
  const query = `
    SELECT id, logo_url
    FROM businesses
    WHERE id = $1
    LIMIT 1
  `;
  const { rows } = await pool.query(query, [businessId]);
  return rows[0] || null;
}

// ------------- SERVICES -------------

async function insertServiceImage({ businessId, serviceId, url }) {
  // Asegurarse de que el servicio pertenece al negocio
  const query = `
    INSERT INTO service_images (service_id, image_url)
    SELECT s.id, $3
    FROM services s
    WHERE s.id = $2
      AND s.business_id = $1
    RETURNING id, service_id, image_url
  `;
  const { rows } = await pool.query(query, [businessId, serviceId, url]);
  return rows[0] || null;
}

async function getServiceImages({ businessId, serviceId }) {
  const query = `
    SELECT si.id, si.service_id, si.image_url
    FROM service_images si
    JOIN services s ON s.id = si.service_id
    WHERE s.business_id = $1
      AND si.service_id = $2
    ORDER BY si.id DESC
  `;
  const { rows } = await pool.query(query, [businessId, serviceId]);
  return rows;
}

// ------------- PRODUCTS -------------

async function insertProductImage({ businessId, productId, url }) {
  const query = `
    INSERT INTO product_images (product_id, image_url)
    SELECT p.id, $3
    FROM products p
    WHERE p.id = $2
      AND p.business_id = $1
    RETURNING id, product_id, image_url
  `;
  const { rows } = await pool.query(query, [businessId, productId, url]);
  return rows[0] || null;
}

async function getProductImages({ businessId, productId }) {
  const query = `
    SELECT pi.id, pi.product_id, pi.image_url
    FROM product_images pi
    JOIN products p ON p.id = pi.product_id
    WHERE p.business_id = $1
      AND pi.product_id = $2
    ORDER BY pi.id DESC
  `;
  const { rows } = await pool.query(query, [businessId, productId]);
  return rows;
}

// ------------- MEDIA BY ID (service/product) -------------

// Busca por id primero en service_images, luego product_images, respetando negocio
async function getMediaById({ businessId, id }) {
  let query = `
    SELECT
      'SERVICE' AS entity_type,
      si.id,
      si.image_url,
      si.service_id AS entity_id
    FROM service_images si
    JOIN services s ON s.id = si.service_id
    WHERE si.id = $2
      AND s.business_id = $1
    LIMIT 1
  `;
  let { rows } = await pool.query(query, [businessId, id]);
  if (rows[0]) return rows[0];

  // product_images
  query = `
    SELECT
      'PRODUCT' AS entity_type,
      pi.id,
      pi.image_url,
      pi.product_id AS entity_id
    FROM product_images pi
    JOIN products p ON p.id = pi.product_id
    WHERE pi.id = $2
      AND p.business_id = $1
    LIMIT 1
  `;
  ({ rows } = await pool.query(query, [businessId, id]));
  return rows[0] || null;
}

async function deleteServiceImage({ id }) {
  const query = `DELETE FROM service_images WHERE id = $1`;
  await pool.query(query, [id]);
}

async function deleteProductImage({ id }) {
  const query = `DELETE FROM product_images WHERE id = $1`;
  await pool.query(query, [id]);
}

module.exports = {
  setBusinessLogo,
  getBusinessLogo,

  insertServiceImage,
  getServiceImages,

  insertProductImage,
  getProductImages,

  // media genérico por id
  getMediaById,
  deleteServiceImage,
  deleteProductImage,
};