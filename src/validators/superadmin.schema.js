const { z } = require('zod');

const businessStatusEnum = z.enum(['ACTIVE', 'INACTIVE']);

const uuidParamSchema = z.object({
  id: z.string().uuid('El id debe ser un UUID válido.'),
});

const timeHHMM = z
  .string()
  .regex(/^\d{2}:\d{2}$/, 'El horario debe tener formato HH:MM.');

const subdomainSchema = z
  .string()
  .min(3, 'El subdomain debe tener al menos 3 caracteres.')
  .max(50, 'El subdomain no puede exceder 50 caracteres.')
  .regex(/^[a-z0-9-]+$/, 'El subdomain solo puede contener letras minúsculas, números y guiones.')
  .refine((value) => !value.startsWith('-') && !value.endsWith('-'), {
    message: 'El subdomain no puede iniciar ni terminar con guion.',
  });

const createBusinessSchema = z.object({
  name: z.string().min(2, 'El nombre del negocio es obligatorio.'),
  status: businessStatusEnum.optional(),
  legal_name: z.string().min(2).optional(),
  phone: z.string().min(7).optional(),
  email: z.string().email('Email del negocio inválido.').optional(),
  address: z.string().min(3).optional(),
  primary_color: z.string().min(3).max(32).optional(),
  secondary_color: z.string().min(3).max(32).optional(),
  logo_url: z.string().url('logo_url debe ser una URL válida.').optional(),
  subscription_start: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'subscription_start debe tener formato YYYY-MM-DD.')
    .optional(),
  subscription_end: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'subscription_end debe tener formato YYYY-MM-DD.')
    .optional(),
  warning_days: z.number().int().min(0).optional(),
  is_configured: z.boolean().optional(),
  opening_time: timeHHMM.optional(),
  closing_time: timeHHMM.optional(),
}).refine(
  (data) => {
    if (!data.opening_time || !data.closing_time) return true;
    return data.opening_time < data.closing_time;
  },
  {
    message: 'opening_time debe ser menor que closing_time.',
    path: ['closing_time'],
  }
);

const createAdminForBusinessSchema = z.object({
  first_name: z.string().min(2, 'first_name es obligatorio.'),
  last_name: z.string().min(2, 'last_name es obligatorio.'),
  email: z.string().email('Email del admin inválido.'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
  is_active: z.boolean().optional(),
  must_change_password: z.boolean().optional(),
});

const updateBusinessSchema = z
  .object({
    name: z.string().min(2).optional(),
    subdomain: subdomainSchema.optional(),
    status: businessStatusEnum.optional(),
    legal_name: z.string().min(2).optional(),
    phone: z.string().min(7).optional(),
    email: z.string().email('Email inválido.').optional(),
    address: z.string().min(3).optional(),
    primary_color: z.string().min(3).max(32).optional(),
    secondary_color: z.string().min(3).max(32).optional(),
    logo_url: z.string().url('logo_url debe ser una URL válida.').optional(),
    subscription_start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'subscription_start debe tener formato YYYY-MM-DD.').optional(),
    subscription_end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'subscription_end debe tener formato YYYY-MM-DD.').optional(),
    warning_days: z.number().int().min(0).optional(),
    is_configured: z.boolean().optional(),
    opening_time: timeHHMM.optional(),
    closing_time: timeHHMM.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debes enviar al menos un campo para actualizar.',
  })
  .refine(
    (data) => {
      if (!data.opening_time || !data.closing_time) return true;
      return data.opening_time < data.closing_time;
    },
    {
      message: 'opening_time debe ser menor que closing_time.',
      path: ['closing_time'],
    }
  );

const changeBusinessStatusSchema = z.object({
  status: businessStatusEnum,
});

const resetAdminPasswordSchema = z.object({
  admin_user_id: z.string().uuid('admin_user_id debe ser un UUID válido.'),
  new_password: z.string().min(6, 'La nueva contraseña debe tener al menos 6 caracteres.'),
  must_change_password: z.boolean().optional(),
});

const updateAdminSchema = z
  .object({
    first_name: z.string().min(2).optional(),
    last_name: z.string().min(2).optional(),
    email: z.string().email('Email del admin inválido.').optional(),
    is_active: z.boolean().optional(),
    must_change_password: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debes enviar al menos un campo para actualizar el admin.',
  });

const updateProfileSchema = z
  .object({
    first_name: z.string().min(2).optional(),
    last_name: z.string().min(2).optional(),
    email: z.string().email('Email inválido.').optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debes enviar al menos un campo para actualizar el perfil.',
  });

module.exports = {
  uuidParamSchema,
  createBusinessSchema,
  updateBusinessSchema,
  changeBusinessStatusSchema,
  resetAdminPasswordSchema,
  updateAdminSchema,
  updateProfileSchema,
  createAdminForBusinessSchema,
};