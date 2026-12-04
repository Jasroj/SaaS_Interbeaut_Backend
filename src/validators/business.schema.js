// src/validators/business.schema.js
const { z } = require('zod');

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato esperado: YYYY-MM-DD');

const nullableIsoDate = z.union([isoDate, z.literal('')]);

const timeHHMM = z
  .string()
  .regex(/^\d{2}:\d{2}$/, 'Formato esperado: HH:MM');

const updateBusinessSettingsSchema = z
  .object({
    name: z.string().min(2).max(150).optional(),
    legal_name: z.string().min(2).max(200).optional(),
    phone: z.string().max(50).optional(),
    email: z.string().email().optional(),
    address: z.string().max(300).optional(),

    primary_color: z.string().max(50).optional(),
    secondary_color: z.string().max(50).optional(),
    logo_url: z.string().url().max(500).optional(),

    subscription_start: nullableIsoDate.optional(),
    subscription_end: nullableIsoDate.optional(),

    warning_days: z.coerce.number().int().min(0).optional(),
    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
    is_configured: z.boolean().optional(),

    opening_time: timeHHMM.optional(),
    closing_time: timeHHMM.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar.',
  })
  .refine(
    (data) => {
      if (!data.opening_time || !data.closing_time) return true;
      return data.opening_time < data.closing_time;
    },
    {
      message: 'opening_time debe ser menor que closing_time.',
      path: ['closing_time'],
    }
  );

const updateBusinessContentSchema = z
  .object({
    about_us: z.string().max(2000).optional().nullable(),
    mission: z.string().max(2000).optional().nullable(),
    vision: z.string().max(2000).optional().nullable(),
    values: z.string().max(2000).optional().nullable(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar.',
  });

module.exports = {
  updateBusinessSettingsSchema,
  updateBusinessContentSchema,
};