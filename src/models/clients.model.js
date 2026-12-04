// src/models/clients.model.js
const { pool } = require('../config/db');

async function insertClient(data) {
  const { business_id, full_name, national_id, phone, email, address } = data;

  const { rows } = await pool.query(
    `
    INSERT INTO clients (business_id, full_name, national_id, phone, email, address)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
    `,
    [business_id, full_name, national_id, phone, email, address]
  );

  return rows[0] || null;
}

async function updateClient(id, data) {
  const { full_name, phone, email, address } = data;
  const { rows } = await pool.query(
    `UPDATE clients
     SET full_name = $1, phone = $2, email = $3, address = $4, updated_at = NOW()
     WHERE id = $5
     RETURNING *`,
    [full_name, phone, email, address, id]
  );
  return rows[0] || null;
}

async function findClientById(id) {
  const { rows } = await pool.query(
    `
    SELECT *
    FROM clients
    WHERE id = $1
    LIMIT 1
    `,
    [id]
  );

  return rows[0] || null;
}

async function findClientByBusinessAndEmail(businessId, email) {
  const { rows } = await pool.query(
    `
    SELECT *
    FROM clients
    WHERE business_id = $1
      AND email = $2
    LIMIT 1
    `,
    [businessId, email]
  );

  return rows[0] || null;
}

async function findClientByBusinessAndNationalId(businessId, nationalId) {
  const { rows } = await pool.query(
    `
    SELECT *
    FROM clients
    WHERE business_id = $1
      AND national_id = $2
    LIMIT 1
    `,
    [businessId, nationalId]
  );

  return rows[0] || null;
}

async function getClientsByBusiness(businessId) {
  const { rows } = await pool.query(
    `
    SELECT *
    FROM clients
    WHERE business_id = $1
    ORDER BY full_name ASC
    `,
    [businessId]
  );

  return rows;
}

async function findByEmailOrNationalId(businessId, { email, national_id }) {
  // Primero intenta por email
  if (email) {
    const byEmail = await findClientByBusinessAndEmail(businessId, email);
    if (byEmail) return byEmail;
  }

  // Luego intenta por identificación
  if (national_id) {
    const byNationalId = await findClientByBusinessAndNationalId(
      businessId,
      national_id
    );
    if (byNationalId) return byNationalId;
  }

  return null;
}

async function createClientForBusiness(businessId, { full_name, national_id, phone, email, address }) {
  return insertClient({
    business_id: businessId,
    full_name,
    national_id,
    phone,
    email,
    address,
  });
}

async function findClientByBusinessAndPhone(businessId, phone) {
  const { rows } = await pool.query(
    `SELECT * FROM clients
     WHERE business_id = $1 AND phone = $2
     LIMIT 1`,
    [businessId, phone]
  );
  return rows[0] || null;
}

module.exports = {
  insertClient,
  updateClient,
  findClientById,
  findClientByBusinessAndEmail,
  findClientByBusinessAndNationalId,
  getClientsByBusiness,
  findByEmailOrNationalId,
  createClientForBusiness,
  findClientByBusinessAndPhone,
};
