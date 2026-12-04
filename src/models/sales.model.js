// src/models/sales.model.js
const { pool } = require('../config/db');

async function getNextSaleNumber(client, businessId) {
  const { rows } = await client.query(
    `
    SELECT COALESCE(MAX(sale_number), 0) + 1 AS next_sale_number
    FROM sales
    WHERE business_id = $1
    `,
    [businessId]
  );

  return Number(rows[0]?.next_sale_number || 1);
}

async function createSaleWithItems({ businessId, createdByUserId, appointmentId, items }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1) Resolver precios reales por item
    // PRODUCT => products.price
    // SERVICE => services.price
    const priced = [];
    for (const it of items) {
      const qty = it.quantity ?? 1;

      if (it.item_type === 'PRODUCT') {
        const p = await client.query(
          `SELECT id, price, stock FROM products WHERE business_id=$1 AND id=$2 AND is_active=true FOR UPDATE`,
          [businessId, it.product_id]
        );
        if (!p.rows[0]) throw { code: '23503', detail: 'Producto inválido' };
        if (p.rows[0].stock < qty) throw { code: 'STOCK', detail: 'Stock insuficiente' };

        // Aqui se cumple la regla de BD:
        // item_type = 'PRODUCT' => product_id lleno, service_id = null
        priced.push({
          item_type: 'PRODUCT',
          product_id: it.product_id,
          service_id: null,
          quantity: qty,
          unit_price: p.rows[0].price,
        });
      } else if (it.item_type === 'SERVICE') {
        const s = await client.query(
          `SELECT id, price FROM services WHERE business_id=$1 AND id=$2 AND is_active=true`,
          [businessId, it.service_id]
        );
        if (!s.rows[0]) throw { code: '23503', detail: 'Servicio inválido' };

        // item_type = 'SERVICE' => service_id lleno, product_id = null
        priced.push({
          item_type: 'SERVICE',
          product_id: null,
          service_id: it.service_id,
          quantity: qty,
          unit_price: s.rows[0].price,
        });
      } else {
        throw { code: '22P02', detail: 'item_type inválido' };
      }
    }

    const total = priced.reduce(
      (acc, it) => acc + Number(it.unit_price) * Number(it.quantity),
      0
    );

    const saleNumber = await getNextSaleNumber(client, businessId);

    // 2) Crear sale
    const saleRes = await client.query(
      `
    INSERT INTO sales (business_id, sale_number, created_by_user, appointment_id, status, total_amount)
    VALUES ($1,$2,$3,$4,'PAID',$5)
    RETURNING * `,
      [businessId, saleNumber, createdByUserId, appointmentId, total]
    );
    const sale = saleRes.rows[0];

    // 3) Crear items + bajar stock
    for (const it of priced) {
      const line_total = Number(it.unit_price) * Number(it.quantity);

      await client.query(
        `
        INSERT INTO sale_items (
          sale_id,
          item_type,
          product_id,
          service_id,
          quantity,
          unit_price,
          line_total
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7)
        `,
        [sale.id, it.item_type, it.product_id, it.service_id, it.quantity, it.unit_price, line_total]
      );

      if (it.item_type === 'PRODUCT') {
        await client.query(
          `UPDATE products
           SET stock = stock - $3,
               updated_at=now()
           WHERE business_id=$1 AND id=$2`,
          [businessId, it.product_id, it.quantity]
        );
      }
    }

    await client.query('COMMIT');

    // 4) Devolver con detalle
    const full = await getById({ businessId, id: sale.id });
    return full;
  } catch (e) {
    await client.query('ROLLBACK');
    if (e?.code === 'STOCK') {
      throw { code: 'STOCK', detail: e.detail };
    }
    throw e;
  } finally {
    client.release();
  }
}

async function list({ businessId, dateFrom, dateTo }) {
  const params = [businessId];
  let where = `WHERE business_id = $1`;

  if (dateFrom) {
    params.push(dateFrom);
    where += ` AND paid_at::date >= $${params.length}`;
  }

  if (dateTo) {
    params.push(dateTo);
    where += ` AND paid_at::date <= $${params.length}`;
  }

  const { rows } = await pool.query(
    `
    SELECT id, sale_number, paid_at, total_amount, status, appointment_id
    FROM sales
    ${where}
    ORDER BY paid_at DESC
    `,
    params
  );
  return rows;
}

async function getById({ businessId, id }) {
  const saleRes = await pool.query(
    `
  SELECT
    s.*,
    c.full_name AS appointment_client_name,
    sv.name AS appointment_service_name
  FROM sales s
  LEFT JOIN appointments a
    ON a.id = s.appointment_id
   AND a.business_id = s.business_id
  LEFT JOIN clients c
    ON c.id = a.client_id
  LEFT JOIN services sv
    ON sv.id = a.service_id
  WHERE s.business_id = $1
    AND s.id = $2
  LIMIT 1
  `,
    [businessId, id]
  );
  const sale = saleRes.rows[0];
  if (!sale) return null;

  const itemsRes = await pool.query(
    `
    SELECT
      si.*,
      p.name AS product_name,
      s.name AS service_name
    FROM sale_items si
    LEFT JOIN products p ON p.id = si.product_id
    LEFT JOIN services s ON s.id = si.service_id
    WHERE si.sale_id = $1
    ORDER BY si.id ASC
    `,
    [id]
  );

  return { ...sale, items: itemsRes.rows };
}

async function findPaidSaleByAppointmentId({ businessId, appointmentId }) {
  const { rows } = await pool.query(
    `
    SELECT id, status, appointment_id, total_amount, paid_at
    FROM sales
    WHERE business_id = $1
      AND appointment_id = $2
      AND status = 'PAID'
    LIMIT 1
    `,
    [businessId, appointmentId]
  );

  return rows[0] || null;
}

module.exports = { createSaleWithItems, list, getById, findPaidSaleByAppointmentId };