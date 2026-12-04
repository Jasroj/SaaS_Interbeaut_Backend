// src/models/contact.model.js
const { pool } = require('../config/db');

/**
 * Inserta un mensaje de contacto y devuelve la fila creada.
 */
async function insertMessage({ full_name, last_name, email, phone, subject, message }) {
  const query = `
    INSERT INTO contact_messages (
      full_name,
      last_name,
      email,
      phone,
      subject,
      message
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *;
  `;

  const values = [full_name, last_name, email, phone, subject, message];
  const { rows } = await pool.query(query, values);
  return rows[0];
}

/**
 * Lista todos los mensajes de contacto ordenados del más reciente al más antiguo.
 */
async function findAllMessages() {
  const query = `
    SELECT *
    FROM contact_messages
    ORDER BY created_at DESC;
  `;
  const { rows } = await pool.query(query);
  return rows;
}

/**
 * Busca un mensaje por id.
 */
async function findMessageById(id) {
  const query = `
    SELECT *
    FROM contact_messages
    WHERE id = $1;
  `;
  const { rows } = await pool.query(query, [id]);
  return rows[0] || null;
}

module.exports = {
  insertMessage,
  findAllMessages,
  findMessageById,
};