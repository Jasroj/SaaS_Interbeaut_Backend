// src/validators/users.schema.js
const { z } = require('zod');

const createUserSchema = z.object({
  first_name: z.string().min(2).max(100),
  last_name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
  is_active: z.boolean().optional(),
  must_change_password: z.boolean().optional(),
});

const updateUserSchema = z
  .object({
    first_name: z.string().min(2).max(100).optional(),
    last_name: z.string().min(2).max(100).optional(),
    email: z.string().email().optional(),
    is_active: z.boolean().optional(),
    must_change_password: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar.',
  });

const updatePasswordSchema = z.object({
  new_password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
  must_change_password: z.boolean().optional(),
});

const listUsersQuerySchema = z.object({
  role: z
    .enum(['ADMIN', 'RECEPTIONIST'])
    .optional(),
  active: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
});

const updateMyProfileSchema = z.object({
  first_name: z.string().min(2).max(100).optional(),
  last_name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
});

const updateMyPasswordSchema = z.object({
  current_password: z.string().min(6, 'La contraseña actual es requerida'),
  new_password: z.string().min(6, 'La nueva contraseña debe tener al menos 6 caracteres'),
});

module.exports = {
  createUserSchema,
  updateUserSchema,
  updatePasswordSchema,
  listUsersQuerySchema,
  updateMyProfileSchema,
  updateMyPasswordSchema,
};
