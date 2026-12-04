// src/validators/reports.schema.js
const { z } = require('zod');

const dailyReportQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato debe ser YYYY-MM-DD'),
});

const monthlyReportQuerySchema = z.object({
  month: z
    .string()
    .regex(/^\d{4}-\d{2}$/, 'Formato debe ser YYYY-MM'),
});

module.exports = {
  dailyReportQuerySchema,
  monthlyReportQuerySchema,
};
