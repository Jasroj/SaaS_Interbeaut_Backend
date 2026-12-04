// src/validators/appointments.schema.js
const { z } = require('zod');
const { clientInputSchema } = require('./clients.schema');

const uuid = z.string().uuid();
const dateYYYYMMDD = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato esperado: YYYY-MM-DD');
const timeHHMM = z.string().regex(/^\d{2}:\d{2}$/, 'Formato de hora esperado: HH:MM');

module.exports = {
  availability: z.object({
    service_id: uuid,
    date: dateYYYYMMDD,
    professional_id: uuid.optional(),
  }),

  listByDay: z.object({
    date: dateYYYYMMDD,
    professional_id: uuid.optional(),
  }),

  byId: z.object({
    id: uuid,
  }),

  create: z.object({
    service_id: uuid,
    professional_id: uuid,
    date: dateYYYYMMDD,
    time: timeHHMM,
    notes: z.string().nullable().optional(),
    client: clientInputSchema,
  }),

  update: z.object({
    id: uuid,
  }),

  updateBody: z
    .object({
      status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'NO_SHOW', 'COMPLETED']).optional(),
      notes: z.string().nullable().optional(),
    })
    .refine((obj) => Object.keys(obj).length > 0, {
      message: 'Debe enviar al menos un campo para actualizar',
      path: [],
    }),
};