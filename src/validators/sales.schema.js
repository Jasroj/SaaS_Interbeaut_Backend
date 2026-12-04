// src/validators/sales.schema.js
const { z } = require('zod');

const uuid = z.string().uuid();

const saleItem = z.discriminatedUnion('item_type', [
  z.object({
    item_type: z.literal('PRODUCT'),
    product_id: uuid,
    quantity: z.coerce.number().int().min(1).default(1),
  }),
  z.object({
    item_type: z.literal('SERVICE'),
    service_id: uuid,
    quantity: z.coerce.number().int().min(1).default(1),
  }),
]);

module.exports = {
  create: z.object({
    appointment_id: uuid.nullable().optional(),
    items: z.array(saleItem).min(1),
  }),

  fromAppointmentParams: z.object({
    appointmentId: uuid,
  }),

  list: z.object({
    date_from: z.string().date().optional(),
    date_to: z.string().date().optional(),   
  }),

  byId: z.object({
    id: uuid,
  }),
};