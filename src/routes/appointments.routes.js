// src/routes/appointments.routes.js
const express = require('express');
const router = express.Router();

const appointmentsController = require('../controllers/appointments.controller');
const authJWT = require('../middlewares/authJWT.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const tenant = require('../middlewares/tenant.middleware');
const validate = require('../middlewares/validate.middleware');

const ROLES = require('../constants/roles');
const appointmentsSchema = require('../validators/appointments.schema');

/**
 * @swagger
 * tags:
 *   - name: Appointments
 *     description: Gestión de citas para el salón (Recepcionista / Admin)
 *
 * components:
 *   schemas:
 *     Appointment:
 *       type: object
 *       description: Representa una cita registrada en el sistema.
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         business_id:
 *           type: string
 *           format: uuid
 *           description: ID del negocio al que pertenece la cita.
 *         client_id:
 *           type: string
 *           format: uuid
 *         service_id:
 *           type: string
 *           format: uuid
 *         professional_id:
 *           type: string
 *           format: uuid
 *         start_at:
 *           type: string
 *           format: date-time
 *           description: Fecha y hora de inicio de la cita (ISO 8601).
 *           example: "2026-03-01T09:30:00-06:00"
 *         end_at:
 *           type: string
 *           format: date-time
 *           description: Fecha y hora de fin de la cita (calculada según la duración del servicio).
 *           example: "2026-03-01T10:30:00-06:00"
 *         status:
 *           type: string
 *           description: Estado actual de la cita.
 *           example: "CONFIRMED"
 *         notes:
 *           type: string
 *           nullable: true
 *         created_by_role:
 *           type: string
 *           description: Rol que creó la cita (CLIENT, RECEPTIONIST o ADMIN).
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - business_id
 *         - client_id
 *         - service_id
 *         - professional_id
 *         - start_at
 *         - end_at
 *         - status
 *
 *     AppointmentCreateInput:
 *       type: object
 *       description: >
 *         Datos necesarios para crear una cita desde recepción. El cliente se crea o reutiliza automáticamente:
 *         - Si existe un cliente en el negocio con el mismo email o national_id, se reutiliza su id.
 *         - Si no existe, se crea el cliente y luego se crea la cita.
 *       properties:
 *         service_id:
 *           type: string
 *           format: uuid
 *           description: ID del servicio.
 *         professional_id:
 *           type: string
 *           format: uuid
 *           description: ID del profesional (staff).
 *         date:
 *           type: string
 *           format: date
 *           description: Fecha de la cita (YYYY-MM-DD).
 *           example: "2026-03-01"
 *         time:
 *           type: string
 *           description: Hora de la cita (HH:MM).
 *           example: "09:30"
 *         notes:
 *           type: string
 *           nullable: true
 *         client:
 *           type: object
 *           description: Datos del cliente (se valida por email o national_id; si existe se reutiliza, si no se crea).
 *           properties:
 *             full_name:
 *               type: string
 *               example: "María Pérez"
 *             national_id:
 *               type: string
 *               example: "112345678"  # recomendado: sin guiones (igual permitís con guiones)
 *             phone:
 *               type: string
 *               example: "+506 8888-8888"
 *             email:
 *               type: string
 *               format: email
 *               example: "maria.perez@example.com"
 *             address:
 *               type: string
 *               example: "San Carlos, Alajuela, Costa Rica"
 *           required:
 *             - full_name
 *             - national_id
 *             - phone
 *             - email
 *             - address
 *       required:
 *         - service_id
 *         - professional_id
 *         - date
 *         - time
 *         - client
 *
 *     AppointmentUpdateInput:
 *       type: object
 *       description: Campos permitidos para actualizar una cita.
 *       properties:
 *         status:
 *           type: string
 *           description: Nuevo estado de la cita.
 *           example: "CANCELLED"
 *         notes:
 *           type: string
 *           nullable: true
 *
 *     AvailabilitySlot:
 *       type: object
 *       description: Slot de tiempo disponible u ocupado para un profesional.
 *       properties:
 *         startAt:
 *           type: string
 *           format: date-time
 *           example: "2026-03-01T09:30:00-06:00"
 *         endAt:
 *           type: string
 *           format: date-time
 *           example: "2026-03-01T10:00:00-06:00"
 *         label:
 *           type: string
 *           example: "09:30"
 *         available:
 *           type: boolean
 *         reason:
 *           type: string
 *           nullable: true
 *           description: Motivo si no está disponible (por ejemplo, BUSY o BLOCKED).
 *
 *     AvailabilityByProfessional:
 *       type: object
 *       description: Disponibilidad de un profesional en un día.
 *       properties:
 *         professional:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               format: uuid
 *             full_name:
 *               type: string
 *             specialty:
 *               type: string
 *               nullable: true
 *         slots:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/AvailabilitySlot'
 *
 *     AvailabilityResponse:
 *       type: object
 *       description: Resumen de disponibilidad para una fecha y servicio.
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Disponibilidad"
 *         data:
 *           type: object
 *           properties:
 *             professionals:
 *               type: array
 *               description: Lista de profesionales compatibles con el servicio.
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     format: uuid
 *                   full_name:
 *                     type: string
 *                   specialty:
 *                     type: string
 *                     nullable: true
 *             availability:
 *               type: array
 *               description: Slots por cada profesional.
 *               items:
 *                 $ref: '#/components/schemas/AvailabilityByProfessional'
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *         errors:
 *           type: array
 *           nullable: true
 *           description: Detalles de validación (si aplica).
 *           items:
 *             type: object
 *             properties:
 *               path:
 *                 type: string
 *               message:
 *                 type: string
 */

/**
 * Todas las rutas de citas requieren:
 * - Autenticación JWT
 * - Pertenecer al tenant del negocio (middleware tenant)
 * - Rol RECEPTIONIST o ADMIN
 */
router.use(authJWT, tenant, requireRole([ROLES.RECEPTIONIST, ROLES.ADMIN]));

/**
 * @swagger
 * /appointments/availability:
 *   get:
 *     summary: Obtener disponibilidad de citas para una fecha
 *     description: >
 *       Devuelve profesionales compatibles y los slots ocupados/disponibles
 *       para la fecha indicada, filtrando opcionalmente por profesional.
 *     tags:
 *       - Appointments
 *     parameters:
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha a consultar (YYYY-MM-DD).
 *       - in: query
 *         name: professional_id
 *         required: false
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del profesional para filtrar la disponibilidad.
 *       - in: query
 *         name: service_id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del servicio para calcular la duración y compatibilidad.
 *     responses:
 *       200:
 *         description: Disponibilidad obtenida correctamente.
 *       400:
 *         description: Parámetros de consulta inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (rol no permitido).
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/availability',
  validate({ query: appointmentsSchema.availability }),
  appointmentsController.getAvailability
);

/**
 * @swagger
 * /appointments/day:
 *   get:
 *     summary: Listar citas de un día
 *     description: Lista todas las citas registradas para una fecha específica del negocio.
 *     tags:
 *       - Appointments
 *     parameters:
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de las citas (YYYY-MM-DD).
 *       - in: query
 *         name: professional_id
 *         required: false
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del profesional para filtrar las citas.
 *     responses:
 *       200:
 *         description: Lista de citas del día.
 *       400:
 *         description: Parámetros de consulta inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (rol no permitido).
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/day',
  validate({ query: appointmentsSchema.listByDay }),
  appointmentsController.listByDay
);

/**
 * @swagger
 * /appointments/{id}:
 *   get:
 *     summary: Obtener detalle de una cita
 *     tags:
 *       - Appointments
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la cita.
 *     responses:
 *       200:
 *         description: Cita encontrada.
 *       400:
 *         description: ID inválido.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (rol no permitido).
 *       404:
 *         description: Cita no encontrada.
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/:id',
  validate({ params: appointmentsSchema.byId }),
  appointmentsController.getById
);

/**
 * @swagger
 * /appointments:
 *   post:
 *     summary: Crear una nueva cita
 *     description: >
 *       Crea una cita desde el módulo de Recepción/Admin. El cliente se crea o reutiliza automáticamente:
 *       - Si existe un cliente en el negocio con el mismo email o national_id, se reutiliza su id.
 *       - Si no existe, se crea el cliente y luego se crea la cita.
 *     tags:
 *       - Appointments
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AppointmentCreateInput'
 *           examples:
 *             ejemplo:
 *               summary: Crear cita con datos del cliente
 *               value:
 *                 service_id: "c1b0a1d2-1234-4d5e-8f90-111111111111"
 *                 professional_id: "d2c3b4a5-2222-4c6d-9e10-222222222222"
 *                 date: "2026-03-01"
 *                 time: "09:30"
 *                 notes: "Cliente llega 10 min antes"
 *                 client:
 *                   full_name: "María Pérez"
 *                   national_id: "112345678"
 *                   phone: "+506 8888-8888"
 *                   email: "maria.perez@example.com"
 *                   address: "San Carlos, Alajuela"
 *     responses:
 *       201:
 *         description: Cita creada correctamente.
 *       400:
 *         description: Datos de entrada inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (rol no permitido).
 *       409:
 *         description: Conflicto (por ejemplo, traslape de horario).
 *       500:
 *         description: Error interno del servidor.
 */
router.post(
  '/',
  validate({ body: appointmentsSchema.create }),
  appointmentsController.create
);

/**
 * @swagger
 * /appointments/{id}:
 *   patch:
 *     summary: Actualizar una cita
 *     description: Permite cambiar el estado y/o notas de una cita.
 *     tags:
 *       - Appointments
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la cita a actualizar.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AppointmentUpdateInput'
 *     responses:
 *       200:
 *         description: Cita actualizada correctamente.
 *       400:
 *         description: ID o datos inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (rol no permitido).
 *       404:
 *         description: Cita no encontrada.
 *       500:
 *         description: Error interno del servidor.
 */
router.patch(
  '/:id',
  validate({
    params: appointmentsSchema.update,
    body: appointmentsSchema.updateBody,
  }),
  appointmentsController.update
);

/**
 * @swagger
 * /appointments/{id}:
 *   delete:
 *     summary: Eliminar una cita
 *     tags:
 *       - Appointments
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la cita a eliminar.
 *     responses:
 *       204:
 *         description: Cita eliminada correctamente (sin contenido).
 *       400:
 *         description: ID inválido.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       404:
 *         description: Cita no encontrada.
 *       500:
 *         description: Error interno del servidor.
 */
router.delete(
  '/:id',
  validate({ params: appointmentsSchema.byId }),
  appointmentsController.remove
);

module.exports = router;