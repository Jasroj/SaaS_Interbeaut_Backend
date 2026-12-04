const { pool } = require('../config/db');

async function listByBusiness({ businessId, isVisible, limit = 50, offset = 0 }) {
  const params = [businessId];
  let where = `WHERE business_id = $1`;

  let visibleFilter;

  if (typeof isVisible === 'boolean') {
    visibleFilter = isVisible;
  } else if (typeof isVisible === 'string') {
    const lower = isVisible.trim().toLowerCase();
    if (lower === 'true') visibleFilter = true;
    else if (lower === 'false') visibleFilter = false;
  }

  if (typeof visibleFilter === 'boolean') {
    params.push(visibleFilter);
    where += ` AND is_visible = $${params.length}`;
  }

  params.push(limit);
  params.push(offset);

  const { rows } = await pool.query(
    `
    SELECT id, business_id, client_name, comment, rating, is_visible, created_at
    FROM reviews
    ${where}
    ORDER BY created_at DESC
    LIMIT $${params.length - 1}
    OFFSET $${params.length}
    `,
    params
  );

  return rows;
}

async function getById({ businessId, id }) {
  const { rows } = await pool.query(
    `
    SELECT id, business_id, client_name, comment, rating, is_visible, created_at
    FROM reviews
    WHERE business_id = $1
      AND id = $2
    LIMIT 1
    `,
    [businessId, id]
  );

  return rows[0] || null;
}

async function create({ businessId, client_name, comment, rating, is_visible = true }) {
  const { rows } = await pool.query(
    `
    INSERT INTO reviews (business_id, client_name, comment, rating, is_visible)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, business_id, client_name, comment, rating, is_visible, created_at
    `,
    [businessId, client_name || null, comment, rating, is_visible]
  );

  return rows[0];
}

async function update({ businessId, id, client_name, comment, rating, is_visible }) {
  const { rows } = await pool.query(
    `
    UPDATE reviews
    SET
      client_name = COALESCE($3, client_name),
      comment = COALESCE($4, comment),
      rating = COALESCE($5, rating),
      is_visible = COALESCE($6, is_visible)
    WHERE business_id = $1
      AND id = $2
    RETURNING id, business_id, client_name, comment, rating, is_visible, created_at
    `,
    [businessId, id, client_name ?? null, comment ?? null, rating ?? null, is_visible ?? null]
  );

  return rows[0] || null;
}

async function updateVisibility({ businessId, id, is_visible }) {
  const { rows } = await pool.query(
    `
    UPDATE reviews
    SET is_visible = $3
    WHERE business_id = $1
      AND id = $2
    RETURNING id, business_id, client_name, comment, rating, is_visible, created_at
    `,
    [businessId, id, is_visible]
  );

  return rows[0] || null;
}

async function remove({ businessId, id }) {
  const result = await pool.query(
    `
    DELETE FROM reviews
    WHERE business_id = $1
      AND id = $2
    `,
    [businessId, id]
  );

  return result.rowCount > 0;
}

module.exports = {
  listByBusiness,
  getById,
  create,
  update,
  updateVisibility,
  remove,
};