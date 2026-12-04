// src/validators/media.schema.js
const { z } = require('zod');

const uuid = z.string().uuid();

const uploadMeta = z.discriminatedUnion('entityType', [
  z.object({
    entityType: z.literal('BUSINESS'),
    entityId: uuid.optional().nullable(),
  }),
  z.object({
    entityType: z.literal('SERVICE'),
    entityId: uuid,
  }),
  z.object({
    entityType: z.literal('PRODUCT'),
    entityId: uuid,
  }),
]);

module.exports = {
  uploadMeta,

  byId: z.object({
    id: uuid,
  }),

  byBusinessParams: z.object({
    businessId: uuid,
  }),

  byServiceParams: z.object({
    serviceId: uuid,
  }),

  byProductParams: z.object({
    productId: uuid,
  }),
};