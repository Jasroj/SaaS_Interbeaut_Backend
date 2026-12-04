// src/validators/auth.schema.js
const { z } = require('zod');

const loginSchema = z
  .object({
    email: z.string().email('Email inválido.'),
    password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
    login_context: z.enum(['SUPERADMIN', 'PUBLIC_BUSINESS'], {
      errorMap: () => ({ message: 'login_context inválido.' }),
    }),
    subdomain: z.string().min(1, 'El subdominio es obligatorio.').optional(),
  })
  .superRefine((data, ctx) => {
    if (data.login_context === 'PUBLIC_BUSINESS' && !data.subdomain) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['subdomain'],
        message: 'El subdominio es obligatorio para el login de negocio.',
      });
    }
  });

module.exports = { loginSchema };
