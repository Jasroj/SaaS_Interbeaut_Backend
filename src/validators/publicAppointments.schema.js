// src/validators/publicAppointments.schema.js
const { z } = require('zod');
const { clientInputSchema } = require('./clients.schema');

const uuid = z.string().uuid();
const dateYYYYMMDD = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato esperado: YYYY-MM-DD');

const timeHHMM = z
  .string()
  .regex(/^\d{2}:\d{2}$/, 'Formato de hora esperado: HH:MM');

const publicAvailability = z.object({
  business_id: uuid,
  service_id: uuid,
  date: dateYYYYMMDD,
  professional_id: uuid.optional(),
});

const publicCreateAppointment = z.object({
  business_id: uuid,
  service_id: uuid,
  professional_id: uuid,
  date: dateYYYYMMDD,
  time: timeHHMM,
  client: clientInputSchema,
  notes: z.string().max(500).nullable().optional(),
});

module.exports = {
  publicAvailability,
  publicCreateAppointment,
};