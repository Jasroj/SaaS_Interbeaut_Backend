// src/validators/products.schema.js
const { z } = require('zod');

const createProductSchema = z.object({
  name: z.string().min(2).max(150),
  description: z.string().max(1000).optional().nullable(),
  price: z.coerce.number().min(0),
  stock: z.coerce.number().int().min(0).optional().default(0),
  is_active: z.boolean().optional().default(true),
});

const updateProductSchema = z
  .object({
    name: z.string().min(2).max(150).optional(),
    description: z.string().max(1000).nullable().optional(),
    price: z.coerce.number().min(0).optional(),
    stock: z.coerce.number().int().min(0).optional(),
    is_active: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar.',
  });
  
const listProductsQuerySchema = z.object({
  search: z
    .string()
    .max(150)
    .optional()
    .transform((v) => {
      if (v === undefined) return undefined;
      const trimmed = v.trim();
      return trimmed === '' ? undefined : trimmed;
    }),
  active: z
    .string()
    .optional()
    .transform((v) => {
      if (v === undefined) return undefined;
      const trimmed = v.trim().toLowerCase();
      if (trimmed === '') return undefined;

      if (trimmed === 'true') return true;
      if (trimmed === 'false') return false;

      return undefined;
    }),
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
};
