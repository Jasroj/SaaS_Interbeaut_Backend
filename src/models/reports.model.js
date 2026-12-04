// src/models/reports.model.js
const { pool } = require('../config/db');

async function getDailySalesSummary(businessId, date) {
  const summaryResult = await pool.query(
    `SELECT
       COALESCE(SUM(total_amount), 0) AS total_sales,
       COUNT(*) AS total_tickets
     FROM sales
     WHERE business_id = $1
       AND status = 'PAID'
       AND DATE(paid_at) = $2`,
    [businessId, date]
  );

  const breakdownResult = await pool.query(
    `SELECT
       si.item_type,
       COALESCE(SUM(si.line_total), 0) AS total_amount,
       COALESCE(SUM(si.quantity), 0) AS total_quantity
     FROM sales s
     JOIN sale_items si ON si.sale_id = s.id
     WHERE s.business_id = $1
       AND s.status = 'PAID'
       AND DATE(s.paid_at) = $2
     GROUP BY si.item_type`,
    [businessId, date]
  );

  return {
    summary: {
      total_sales: Number(summaryResult.rows[0].total_sales || 0),
      total_tickets: Number(summaryResult.rows[0].total_tickets || 0),
    },
    breakdown: breakdownResult.rows.map((row) => ({
      item_type: row.item_type,
      total_amount: Number(row.total_amount || 0),
      total_quantity: Number(row.total_quantity || 0),
    })),
  };
}

async function getMonthlySalesSummary(businessId, month) {
  const monthDate = `${month}-01`;

  const summaryResult = await pool.query(
    `SELECT
       COALESCE(SUM(total_amount), 0) AS total_sales,
       COUNT(*) AS total_tickets
     FROM sales
     WHERE business_id = $1
       AND status = 'PAID'
       AND DATE_TRUNC('month', paid_at) = DATE_TRUNC('month', $2::date)`,
    [businessId, monthDate]
  );

  const breakdownResult = await pool.query(
    `SELECT
       si.item_type,
       COALESCE(SUM(si.line_total), 0) AS total_amount,
       COALESCE(SUM(si.quantity), 0) AS total_quantity
     FROM sales s
     JOIN sale_items si ON si.sale_id = s.id
     WHERE s.business_id = $1
       AND s.status = 'PAID'
       AND DATE_TRUNC('month', s.paid_at) = DATE_TRUNC('month', $2::date)
     GROUP BY si.item_type`,
    [businessId, monthDate]
  );

  return {
    summary: {
      total_sales: Number(summaryResult.rows[0].total_sales || 0),
      total_tickets: Number(summaryResult.rows[0].total_tickets || 0),
    },
    breakdown: breakdownResult.rows.map((row) => ({
      item_type: row.item_type,
      total_amount: Number(row.total_amount || 0),
      total_quantity: Number(row.total_quantity || 0),
    })),
  };
}

module.exports = {
  getDailySalesSummary,
  getMonthlySalesSummary,
};
