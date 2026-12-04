const { z } = require('zod');

const uuid = z.string().uuid();

const booleanFromQuery = z.preprocess((value) => {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return value.toLowerCase() === 'true';
  return value;
}, z.boolean());

const intFromQuery = z.preprocess((value) => {
  if (value === undefined || value === null || value === '') return undefined;
  return Number(value);
}, z.number().int().min(0));

const limitFromQuery = z.preprocess((value) => {
  if (value === undefined || value === null || value === '') return undefined;
  return Number(value);
}, z.number().int().min(0).max(200));

module.exports = {
  create: z.object({
    client_name: z.string().max(120).nullable().optional(),
    comment: z.string().min(1, 'El comentario es obligatorio.'),
    rating: z.number().int().min(1).max(5),
    is_visible: z.boolean().optional(),
  }),

  list: z.object({
    is_visible: booleanFromQuery.optional(),
    limit: limitFromQuery.optional(),
    offset: intFromQuery.optional(),
  }),

  byId: z.object({
    id: uuid,
  }),

  update: z.object({
    id: uuid,
  }),

  updateBody: z
    .object({
      client_name: z.string().max(120).nullable().optional(),
      comment: z.string().min(1).optional(),
      rating: z.number().int().min(1).max(5).optional(),
      is_visible: z.boolean().optional(),
    })
    .refine((obj) => Object.keys(obj).length > 0, {
      message: 'Debe enviar al menos un campo para actualizar.',
      path: [],
    }),

  visibility: z.object({
    id: uuid,
  }),

  visibilityBody: z.object({
    is_visible: z.boolean(),
  }),
};