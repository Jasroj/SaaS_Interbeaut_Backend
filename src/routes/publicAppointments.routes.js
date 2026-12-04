// src/routes/publicAppointments.routes.js
const router = require('express').Router();

const validate = require('../middlewares/validate.middleware');
const publicAppointmentsController = require('../controllers/publicAppointments.controller');
const publicAppointmentsSchema = require('../validators/publicAppointments.schema');

/**
 * IMPORTANTE:
 * Este router NO usa authJWT ni tenant.
 * Se identifica el negocio por business_id en query/body.
 */

/**
 * @swagger
 * tags:
 *   - name: PublicAppointments
 *     description: Endpoints públicos para ver disponibilidad y crear citas sin autenticación
 */

/**
 * @swagger
 * /public/appointments/availability:
 *   get:
 *     summary: Ver disponibilidad pública de citas
 *     description: >
 *       Devuelve profesionales compatibles con un servicio y los slots disponibles/ocupados
 *       para una fecha específica, sin requerir autenticación.
 *     tags:
 *       - PublicAppointments
 *     parameters:
 *       - in: query
 *         name: business_id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: service_id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: professional_id
 *         required: false
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Disponibilidad obtenida correctamente.
 *       400:
 *         description: Parámetros inválidos.
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/availability',
  validate({ query: publicAppointmentsSchema.publicAvailability }),
  publicAppointmentsController.getPublicAvailability
);

/**
 * @swagger
 * /public/appointments:
 *   post:
 *     summary: Crear cita desde el sitio público
 *     description: >
 *       Crea una cita en nombre de un cliente (sin login) a partir de la fecha, hora y datos personales.
 *       Si el cliente ya existe (por email o identificación), se reutiliza el registro.
 *     tags:
 *       - PublicAppointments
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - business_id
 *               - service_id
 *               - professional_id
 *               - date
 *               - time
 *               - client
 *             properties:
 *               business_id:
 *                 type: string
 *                 format: uuid
 *               service_id:
 *                 type: string
 *                 format: uuid
 *               professional_id:
 *                 type: string
 *                 format: uuid
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2026-03-01"
 *               time:
 *                 type: string
 *                 example: "09:30"
 *               client:
 *                 type: object
 *                 required:
 *                   - full_name
 *                   - national_id
 *                   - phone
 *                   - email
 *                   - address
 *                 properties:
 *                   full_name:
 *                     type: string
 *                     example: "María Pérez"
 *                   national_id:
 *                     type: string
 *                     example: "112345678"
 *                   phone:
 *                     type: string
 *                     example: "+506 8888-8888"
 *                   email:
 *                     type: string
 *                     format: email
 *                     example: "maria.perez@example.com"
 *                   address:
 *                     type: string
 *                     example: "San Carlos, Alajuela"
 *               notes:
 *                 type: string
 *                 nullable: true
 *           examples:
 *             ejemplo:
 *               summary: Crear cita pública con date + time
 *               value:
 *                 business_id: "e43fa244-8313-4e50-b897-16962e8e42f2"
 *                 service_id: "9767b7b4-d928-463e-a382-f83f699b77d1"
 *                 professional_id: "15dbde2b-0e49-46d3-af1d-f8055564b8d3"
 *                 date: "2026-03-04"
 *                 time: "13:30"
 *                 client:
 *                   full_name: "María Pérez"
 *                   national_id: "112345678"
 *                   phone: "+506 8888-8888"
 *                   email: "maria.perez@example.com"
 *                   address: "San Carlos, Alajuela"
 *                 notes: "Cliente llega 10 min antes"
 *     responses:
 *       201:
 *         description: Cita creada correctamente.
 *       400:
 *         description: Datos inválidos.
 *       500:
 *         description: Error interno del servidor.
 */
router.post(
  '/',
  validate({ body: publicAppointmentsSchema.publicCreateAppointment }),
  publicAppointmentsController.createPublicAppointment
);

module.exports = router;