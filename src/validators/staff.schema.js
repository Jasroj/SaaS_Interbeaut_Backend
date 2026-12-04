// src/validators/staff.schema.js
const { z } = require('zod');


const baseStaffSchema = z.object({
  full_name: z.string().min(2).max(150),
  position: z.enum(['RECEPTION', 'PROFESSIONAL']),
  specialty: z.string().max(150).optional().nullable(),
  phone: z.string().max(50).optional().nullable(),
  is_active: z.boolean().optional(),
  user_id: z.string().uuid('user_id debe ser UUID').optional().nullable(),
});


const createStaffSchema = baseStaffSchema.refine(
  (data) =>
    (data.position === 'RECEPTION' && data.user_id) ||
    (data.position === 'PROFESSIONAL' && !data.user_id),
  {
    message:
      'Para RECEPTION es obligatorio user_id, y para PROFESSIONAL user_id debe ser nulo.',
    path: ['user_id'],
  }
);


const updateStaffSchema = baseStaffSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar.',
  })
  .refine(
    (data) => {
      if (!data.position && data.user_id === undefined) return true;


      if (data.position === 'RECEPTION' && data.user_id === null) return false;
      if (data.position === 'PROFESSIONAL' && data.user_id) return false;


      return true;
    },
    {
      message:
        'La combinación de position y user_id no es válida (RECEPTION requiere user_id, PROFESSIONAL no debe tenerlo).',
      path: ['user_id'],
    }
  );


const localDateTime = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/,
    'Debe tener formato YYYY-MM-DDTHH:mm:ss (sin zona horaria)'
  );


const createUnavailabilitySchema = z.object({
  start_at: localDateTime,
  end_at: localDateTime,
  reason: z.string().max(200).optional().nullable(),
});


const unavailabilityRangeQuerySchema = z
  .object({
    from: localDateTime.optional(),
    to: localDateTime.optional(),
  })
  .refine((q) => !(q.from && !q.to) && !(!q.from && q.to), {
    message: 'Si envías from, también debes enviar to (y viceversa).',
  });


module.exports = {
  createStaffSchema,
  updateStaffSchema,
  createUnavailabilitySchema,
  unavailabilityRangeQuerySchema,
};
