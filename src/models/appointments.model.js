// src/models/appointments.model.js
const { pool } = require('../config/db');

async function findCompatibleProfessionals({ businessId, serviceId }) {
  const query = `
    SELECT st.id, st.full_name, st.specialty
    FROM staff st
    JOIN services s
      ON s.id = $2
     AND s.business_id = $1
    JOIN service_categories sc
      ON sc.id = s.category_id
    WHERE st.business_id = $1
      AND st.position = 'PROFESSIONAL'
      AND st.is_active = true
      AND st.specialty IS NOT NULL
      AND TRIM(st.specialty) <> ''
      AND LOWER(TRIM(st.specialty)) = LOWER(TRIM(sc.required_specialty))
    ORDER BY st.full_name ASC
  `;

  const { rows } = await pool.query(query, [businessId, serviceId]);
  return rows;
}

async function findBusyRangesForProfessional({ businessId, professionalId, startAt, endAt }) {
  const query = `
    SELECT start_at, end_at
    FROM appointments
    WHERE business_id = $1
      AND professional_id = $2
      AND start_at < $4
      AND end_at > $3
      AND status IN ('PENDING','CONFIRMED','COMPLETED')
    ORDER BY start_at ASC
  `;
  const { rows } = await pool.query(query, [businessId, professionalId, startAt, endAt]);
  return rows;
}

async function findUnavailabilityForProfessional({ businessId, professionalId, startAt, endAt }) {
  const query = `
    SELECT start_at, end_at, reason
    FROM staff_unavailability
    WHERE business_id = $1
      AND staff_id = $2
      AND start_at < $4
      AND end_at > $3
    ORDER BY start_at ASC
  `;
  const { rows } = await pool.query(query, [businessId, professionalId, startAt, endAt]);
  return rows;
}

async function listByRange({ businessId, startAt, endAt, professionalId }) {
  const params = [businessId, startAt, endAt];
  let filterPro = '';
  if (professionalId) {
    params.push(professionalId);
    filterPro = `AND a.professional_id = $4`;
  }

  const query = `
    SELECT
      a.id,
      a.start_at,
      a.end_at,
      a.status,
      a.notes,
      a.client_id,
      c.full_name AS client_name,
      c.phone AS client_phone,
      a.service_id,
      s.name AS service_name,
      s.price AS service_price,
      s.duration_minutes,
      a.professional_id,
      st.full_name AS professional_name,
      sl.id AS sale_id,
      sl.status AS sale_status
    FROM appointments a
    JOIN clients c ON c.id = a.client_id
    JOIN services s ON s.id = a.service_id
    JOIN staff st ON st.id = a.professional_id
    LEFT JOIN sales sl
      ON sl.appointment_id = a.id
     AND sl.business_id = a.business_id
     AND sl.status = 'PAID'
    WHERE a.business_id = $1
      AND a.start_at >= $2
      AND a.start_at < $3
      ${filterPro}
    ORDER BY a.start_at ASC
  `;

  const { rows } = await pool.query(query, params);
  return rows;
}

async function getById({ businessId, id }) {
  const query = `
    SELECT
      a.*,
      c.full_name AS client_name, c.national_id, c.phone AS client_phone, c.email AS client_email, c.address AS client_address,
      s.name AS service_name, s.price AS service_price, s.duration_minutes,
      st.full_name AS professional_name
    FROM appointments a
    JOIN clients c ON c.id = a.client_id
    JOIN services s ON s.id = a.service_id
    JOIN staff st ON st.id = a.professional_id
    WHERE a.business_id = $1 AND a.id = $2
    LIMIT 1
  `;
  const { rows } = await pool.query(query, [businessId, id]);
  return rows[0] || null;
}

async function create({
  businessId,
  client_id,
  service_id,
  professional_id,
  start_at,
  end_at,
  notes,
  createdByRole,
}) {
  const query = `
    INSERT INTO appointments (
      business_id, client_id, service_id, professional_id,
      start_at, end_at, status, created_by_role, notes
    )
    VALUES ($1,$2,$3,$4,$5,$6,'CONFIRMED',$7,$8)
    RETURNING *
  `;
  const { rows } = await pool.query(query, [
    businessId,
    client_id,
    service_id,
    professional_id,
    start_at,
    end_at,
    createdByRole,
    notes || null,
  ]);
  return rows[0];
}

async function update({ businessId, id, status, notes }) {
  const query = `
    UPDATE appointments
    SET
      status = COALESCE($3, status),
      notes = COALESCE($4, notes),
      updated_at = now()
    WHERE business_id = $1 AND id = $2
    RETURNING *
  `;
  const { rows } = await pool.query(query, [businessId, id, status || null, notes || null]);
  return rows[0];
}

async function remove({ businessId, id }) {
  const query = `DELETE FROM appointments WHERE business_id = $1 AND id = $2`;
  await pool.query(query, [businessId, id]);
}

async function findServiceById({ businessId, serviceId }) {
  const query = `
    SELECT id, duration_minutes
    FROM services
    WHERE business_id = $1 AND id = $2
    LIMIT 1
  `;
  const { rows } = await pool.query(query, [businessId, serviceId]);
  return rows[0] || null;
}

module.exports = {
  findCompatibleProfessionals,
  findBusyRangesForProfessional,
  findUnavailabilityForProfessional,
  listByRange,
  getById,
  create,
  update,
  remove,
  findServiceById,
};
