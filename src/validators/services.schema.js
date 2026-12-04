// src/validators/services.schema.js
const { z } = require('zod');

const uuidParamSchema = z.object({
  id: z.string().uuid('El id debe ser un UUID válido.'),
});

const createCategorySchema = z.object({
  name: z.string().min(2, 'El nombre es obligatorio.'),
  required_specialty: z
    .string()
    .min(2, 'La especialidad relacionada es obligatoria.'),
});

const updateCategorySchema = z
  .object({
    name: z.string().min(2, 'El nombre es obligatorio.').optional(),
    required_specialty: z
      .string()
      .min(2, 'La especialidad relacionada es obligatoria.')
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar.',
  });

const createServiceSchema = z.object({
  category_id: z.string().uuid('category_id debe ser un UUID válido'),
  name: z.string().min(2).max(150),
  description: z.string().max(1000).optional().nullable(),
  duration_minutes: z.coerce.number().int().positive(),
  price: z.coerce.number().min(0),
  is_active: z.boolean().optional(),
});

const updateServiceSchema = createServiceSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar.',
  });

const listServicesQuerySchema = z.object({
  category_id: z.string().uuid().optional(),
  active: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  search: z.string().trim().min(1).max(150).optional(),
});

module.exports = {
  uuidParamSchema,
  createCategorySchema,
  createServiceSchema,
  updateCategorySchema,
  updateServiceSchema,
  listServicesQuerySchema,
};
