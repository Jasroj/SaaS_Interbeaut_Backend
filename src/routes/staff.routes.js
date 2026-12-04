// src/routes/staff.routes.js
const router = require('express').Router();

const authJWT = require('../middlewares/authJWT.middleware');
const tenant = require('../middlewares/tenant.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const validate = require('../middlewares/validate.middleware');

const ROLES = require('../constants/roles');
const staffController = require('../controllers/staff.controller');
const {
  createStaffSchema,
  updateStaffSchema,
  createUnavailabilitySchema,
  unavailabilityRangeQuerySchema,
} = require('../validators/staff.schema');

/**
 * @swagger
 * tags:
 *   name: Staff
 *   description: Gestión del personal del salón (ADMIN)
 */

// ADMIN del negocio gestiona staff

/**
 * @swagger
 * /staff:
 *   get:
 *     summary: Listar personal del negocio
 *     description: Devuelve el listado de personal (recepcionistas y profesionales) asociado al negocio del ADMIN autenticado.
 *     tags: [Staff]
 *     responses:
 *       200:
 *         description: Lista de personal obtenida correctamente
 *       401:
 *         description: No autorizado
 */
router.get(
  '/',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN, ROLES.RECEPTIONIST]),
  staffController.list
);

/**
 * @swagger
 * /staff:
 *   post:
 *     summary: Crear un nuevo miembro del personal
 *     description: Permite registrar un nuevo miembro del staff para el negocio (por ejemplo, recepcionista o profesional).
 *     tags: [Staff]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - full_name
 *               - position
 *             properties:
 *               full_name:
 *                 type: string
 *                 example: "María Pérez"
 *               position:
 *                 type: string
 *                 example: "PROFESSIONAL"
 *                 description: "Valores permitidos: RECEPTION o PROFESSIONAL"
 *               specialty:
 *                 type: string
 *                 example: "Cabello o Uñas"
 *               phone:
 *                 type: string
 *                 example: "8888-8888"
 *               user_id:
 *                 type: string
 *                 nullable: true
 *                 description: "Solo para posición RECEPTION, enlaza con un usuario del sistema"
 *     responses:
 *       201:
 *         description: Miembro del personal creado correctamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 */
router.post(
  '/',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ body: createStaffSchema }),
  staffController.create
);

/**
 * @swagger
 * /staff/{id}/future-appointments-summary:
 *   get:
 *     summary: Obtener resumen de citas futuras de un profesional
 *     description: >
 *       Devuelve un resumen con la cantidad de citas futuras activas asociadas a un miembro del staff.
 *       Esta ruta se usa principalmente antes de desactivar a un profesional, para advertir si tiene
 *       citas pendientes o confirmadas que podrían afectar la agenda.
 *       Si el staff no es de tipo PROFESSIONAL, devuelve cero citas futuras.
 *     tags: [Staff]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del miembro del staff
 *     responses:
 *       200:
 *         description: Resumen de citas futuras obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Resumen de citas futuras obtenido correctamente.
 *                 data:
 *                   type: object
 *                   properties:
 *                     has_future_appointments:
 *                       type: boolean
 *                       example: true
 *                     future_appointments_count:
 *                       type: integer
 *                       example: 3
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Staff no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.get(
  '/:id/future-appointments-summary',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  staffController.getFutureAppointmentsSummary
);

/**
 * @swagger
 * /staff/{id}:
 *   patch:
 *     summary: Actualizar un miembro del personal
 *     description: Permite modificar los datos de un miembro del staff (por ejemplo, activar/desactivar, cambiar especialidad, etc.).
 *     tags: [Staff]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del miembro del staff
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Campos del personal a actualizar
 *             properties:
 *               full_name:
 *                 type: string
 *               position:
 *                 type: string
 *               specialty:
 *                 type: string
 *               phone:
 *                 type: string
 *               is_active:
 *                 type: boolean
 *               user_id:
 *                 type: string
 *                 nullable: true
 *     responses:
 *       200:
 *         description: Miembro del personal actualizado correctamente
 *       404:
 *         description: Miembro del personal no encontrado
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 */
router.patch(
  '/:id',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ body: updateStaffSchema }),
  staffController.update
);

/**
 * @swagger
 * /staff/{id}/unavailability:
 *   post:
 *     summary: Crear un bloqueo de agenda para un miembro del staff
 *     description: Crea un periodo de no disponibilidad (vacaciones, almuerzo, incapacidad, etc.) para evitar reservas en ese rango de tiempo.
 *     tags: [Staff]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del miembro del staff
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - start_at
 *               - end_at
 *             properties:
 *               start_at:
 *                 type: string
 *                 example: "2026-03-10T12:00:00"
 *               end_at:
 *                 type: string
 *                 example: "2026-03-10T13:00:00"
 *               reason:
 *                 type: string
 *                 example: "Almuerzo"
 *     responses:
 *       201:
 *         description: Bloqueo creado correctamente
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Staff no encontrado
 *       409:
 *         description: Conflicto por traslape de bloqueos
 */
router.post(
  '/:id/unavailability',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ body: createUnavailabilitySchema }),
  staffController.createUnavailability
);

/**
 * @swagger
 * /staff/{id}/unavailability:
 *   get:
 *     summary: Listar bloqueos de agenda de un miembro del staff
 *     description: Devuelve los periodos de no disponibilidad registrados para el staff.
 *     tags: [Staff]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del miembro del staff
 *       - in: query
 *         name: from
 *         required: false
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha inicio del filtro
 *       - in: query
 *         name: to
 *         required: false
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha fin del filtro
 *     responses:
 *       200:
 *         description: Bloqueos obtenidos correctamente
 *       400:
 *         description: Parámetros inválidos
 *       404:
 *         description: Staff no encontrado
 */
router.get(
  '/:id/unavailability',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ query: unavailabilityRangeQuerySchema }),
  staffController.listUnavailability
);

/**
 * @swagger
 * /staff/specialties:
 *   get:
 *     summary: Listar especialidades únicas de profesionales
 *     description: Devuelve las especialidades ya registradas en los profesionales activos del negocio.
 *     tags: [Staff]
 *     responses:
 *       200:
 *         description: Especialidades obtenidas correctamente
 *       401:
 *         description: No autorizado
 */
router.get(
  '/specialties',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  staffController.listSpecialties
);

/**
 * @swagger
 * /staff/unavailability/{unavailabilityId}:
 *   delete:
 *     summary: Eliminar un bloqueo de agenda
 *     description: Elimina un registro de no disponibilidad del staff.
 *     tags: [Staff]
 *     parameters:
 *       - in: path
 *         name: unavailabilityId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del bloqueo de disponibilidad
 *     responses:
 *       200:
 *         description: Bloqueo eliminado correctamente
 *       404:
 *         description: Bloqueo no encontrado
 */
router.delete(
  '/unavailability/:unavailabilityId',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  staffController.deleteUnavailability
);

module.exports = router;
