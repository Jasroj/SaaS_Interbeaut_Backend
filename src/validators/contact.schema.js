// src/validators/contact.schema.js
const { z } = require('zod');

const createContactMessageSchema = z.object({
  full_name: z
    .string({
      required_error: 'El nombre es obligatorio',
      invalid_type_error: 'El nombre debe ser texto',
    })
    .min(1, 'El nombre es obligatorio')
    .max(100, 'El nombre no puede superar los 100 caracteres'),

  last_name: z
    .string({
      required_error: 'Los apellidos son obligatorios',
      invalid_type_error: 'Los apellidos deben ser texto',
    })
    .min(1, 'Los apellidos son obligatorios')
    .max(100, 'Los apellidos no pueden superar los 100 caracteres'),

  email: z
    .string({
      required_error: 'El correo electrónico es obligatorio',
      invalid_type_error: 'El correo electrónico debe ser texto',
    })
    .email('El correo electrónico no tiene un formato válido')
    .max(150, 'El correo electrónico no puede superar los 150 caracteres'),

  phone: z
    .string({
      required_error: 'El número de teléfono es obligatorio',
      invalid_type_error: 'El número de teléfono debe ser texto',
    })
    .min(8, 'El número de teléfono debe tener al menos 8 caracteres')
    .max(20, 'El número de teléfono no puede superar los 20 caracteres'),

  subject: z
    .string({
      required_error: 'El asunto es obligatorio',
      invalid_type_error: 'El asunto debe ser texto',
    })
    .min(1, 'El asunto es obligatorio')
    .max(150, 'El asunto no puede superar los 150 caracteres'),

  message: z
    .string({
      required_error: 'El mensaje es obligatorio',
      invalid_type_error: 'El mensaje debe ser texto',
    })
    .min(1, 'El mensaje es obligatorio')
    .max(2000, 'El mensaje no puede superar los 2000 caracteres'),
});

const contactIdParamsSchema = z.object({
  id: z.string().uuid('id debe ser un UUID válido'),
});

module.exports = {
  createContactMessageSchema,
  contactIdParamsSchema,
};