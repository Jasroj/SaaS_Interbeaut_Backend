// src/validators/clients.schema.js
const { z } = require('zod');

const uuid = z.string().uuid();

const digitsOnly = (val) => String(val ?? '').replace(/\D/g, '');

const nationalId = z
  .string()
  .min(3, 'national_id es obligatorio.')
  .transform((v) => digitsOnly(v))
  .refine((v) => v.length >= 6 && v.length <= 20, {
    message:
      'national_id inválido. Debe contener entre 6 y 20 dígitos (con o sin guiones).',
  });

const phone = z
  .string()
  .min(7, 'phone es obligatorio.')
  .max(30, 'phone demasiado largo.')
  .transform((v) => v.trim())
  .refine((v) => /^\+?[0-9][0-9\-\s()]*$/.test(v), {
    message: 'phone inválido. Solo se permiten dígitos, +, espacios, guiones y paréntesis. El + solo puede ir al inicio.',
  })
  .refine((v) => {
    const digits = v.replace(/\D/g, '');
    return digits.length >= 8 && digits.length <= 15;
  }, {
    message: 'phone inválido. Debe tener entre 8 y 15 dígitos (puede incluir +, guiones o espacios).',
  });

const email = z
  .string()
  .email('email inválido.')
  .transform((v) => v.trim().toLowerCase());

/**
 * ✅ Schema reutilizable para "client" en citas (internas y públicas)
 * Nota: NO incluye business_id porque en appointments internos el businessId viene del tenant,
 * y en público viene fuera (business_id en el body).
 */
const clientInputSchema = z.object({
  full_name: z.string().min(2, 'full_name es obligatorio.').transform((v) => v.trim()),
  national_id: nationalId,
  phone: phone,
  email: email,
  address: z.string().min(3, 'address es obligatorio.').transform((v) => v.trim()),
});

const createClientSchema = z.object({
  business_id: uuid,
  ...clientInputSchema.shape,
});

const getClientByIdParamsSchema = z.object({
  id: uuid,
});

const businessIdQuerySchema = z.object({
  business_id: uuid,
});

module.exports = {
  createClientSchema,
  clientInputSchema,
  getClientByIdParamsSchema,
  businessIdQuerySchema,
};