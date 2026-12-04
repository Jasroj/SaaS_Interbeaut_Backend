// src/routes/business.routes.js
const router = require('express').Router();

const authJWT = require('../middlewares/authJWT.middleware');
const tenant = require('../middlewares/tenant.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const validate = require('../middlewares/validate.middleware');

const ROLES = require('../constants/roles');
const businessController = require('../controllers/business.controller');
const {
  updateBusinessSettingsSchema,
  updateBusinessContentSchema,
} = require('../validators/business.schema');

/**
 * @swagger
 * tags:
 *   - name: Business
 *     description: Configuración y contenido del negocio (panel Admin)
 *
 * components:
 *   schemas:
 *     BusinessSettings:
 *       type: object
 *       description: Datos de configuración interna del negocio.
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         status:
 *           type: string
 *           enum: [ACTIVE, INACTIVE]
 *         legal_name:
 *           type: string
 *           nullable: true
 *         phone:
 *           type: string
 *           nullable: true
 *         email:
 *           type: string
 *           format: email
 *           nullable: true
 *         address:
 *           type: string
 *           nullable: true
 *         primary_color:
 *           type: string
 *           nullable: true
 *         secondary_color:
 *           type: string
 *           nullable: true
 *         logo_url:
 *           type: string
 *           format: uri
 *           nullable: true
 *         subscription_start:
 *           type: string
 *           format: date
 *           nullable: true
 *         subscription_end:
 *           type: string
 *           format: date
 *           nullable: true
 *         warning_days:
 *           type: integer
 *         opening_time:
 *           type: string
 *           example: "09:00"
 *           description: Hora de apertura (HH:MM).
 *           nullable: true
 *         closing_time:
 *           type: string
 *           example: "18:00"
 *           description: Hora de cierre (HH:MM).
 *           nullable: true
 *         is_configured:
 *           type: boolean
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *
 *     BusinessSettingsUpdateInput:
 *       type: object
 *       description: Datos permitidos para actualizar la configuración del negocio.
 *       properties:
 *         name:
 *           type: string
 *         legal_name:
 *           type: string
 *         phone:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *         address:
 *           type: string
 *         primary_color:
 *           type: string
 *         secondary_color:
 *           type: string
 *         logo_url:
 *           type: string
 *           format: uri
 *         subscription_start:
 *           type: string
 *           format: date
 *         subscription_end:
 *           type: string
 *           format: date
 *         warning_days:
 *           type: integer
 *         opening_time:
 *           type: string
 *           example: "09:00"
 *         closing_time:
 *           type: string
 *           example: "18:00"
 *         status:
 *           type: string
 *           enum: [ACTIVE, INACTIVE]
 *         is_configured:
 *           type: boolean
 *
 *     BusinessContent:
 *       type: object
 *       description: Contenido institucional mostrado en la página pública.
 *       properties:
 *         business_id:
 *           type: string
 *           format: uuid
 *         about_us:
 *           type: string
 *           nullable: true
 *         mission:
 *           type: string
 *           nullable: true
 *         vision:
 *           type: string
 *           nullable: true
 *         values:
 *           type: string
 *           nullable: true
 *         updated_at:
 *           type: string
 *           format: date-time
 *           nullable: true
 *
 *     BusinessContentUpdateInput:
 *       type: object
 *       description: Datos permitidos para actualizar el contenido institucional.
 *       properties:
 *         about_us:
 *           type: string
 *         mission:
 *           type: string
 *         vision:
 *           type: string
 *         values:
 *           type: string
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *         details:
 *           type: array
 *           items:
 *             type: string
 */

/**
 * @swagger
 * /business/public/subdomain/{subdomain}:
 *   get:
 *     summary: Obtener negocio público por subdomain
 *     description: Devuelve la información pública de un negocio activo a partir de su subdomain.
 *     tags:
 *       - Business
 *     parameters:
 *       - in: path
 *         name: subdomain
 *         required: true
 *         schema:
 *           type: string
 *         description: Subdomain del negocio.
 *     responses:
 *       200:
 *         description: Negocio obtenido correctamente.
 *       404:
 *         description: Negocio no encontrado.
 *       403:
 *         description: Negocio inactivo.
 *       500:
 *         description: Error interno del servidor.
 */
router.get('/public/subdomain/:subdomain', businessController.getPublicBusinessBySubdomain);

/**
 * Todas las rutas de negocio:
 * - Requieren autenticación JWT
 * - Respetan el tenant del negocio
 * - Solo pueden ser usadas por ADMIN
 */

/**
 * @swagger
 * /business:
 *   get:
 *     summary: Obtener la configuración de mi negocio
 *     description: Devuelve los datos de configuración del negocio al que pertenece el Admin autenticado.
 *     tags:
 *       - Business
 *     responses:
 *       200:
 *         description: Configuración del negocio obtenida correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BusinessSettings'
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (solo Admin).
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  businessController.getMyBusiness
);

/**
 * @swagger
 * /business:
 *   patch:
 *     summary: Actualizar configuración de mi negocio
 *     description: >
 *       Permite al Admin actualizar parámetros de configuración del negocio
 *       (colores, contacto, datos generales, políticas, etc.).
 *     tags:
 *       - Business
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BusinessSettingsUpdateInput'
 *     responses:
 *       200:
 *         description: Configuración actualizada correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BusinessSettings'
 *       400:
 *         description: Datos de entrada inválidos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (solo Admin).
 *       500:
 *         description: Error interno del servidor.
 */
router.patch(
  '/',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ body: updateBusinessSettingsSchema }),
  businessController.updateMyBusiness
);

/**
 * @swagger
 * /business/content:
 *   get:
 *     summary: Obtener contenido público de mi negocio
 *     description: Devuelve el contenido que se muestra en la página pública del negocio (textos, secciones, redes, etc.).
 *     tags:
 *       - Business
 *     responses:
 *       200:
 *         description: Contenido del negocio obtenido correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BusinessContent'
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (solo Admin).
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/content',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  businessController.getMyBusinessContent
);

/**
 * @swagger
 * /business/public/content/{subdomain}:
 *   get:
 *     summary: Obtener contenido público de un negocio por subdomain
 *     description: Devuelve el contenido institucional visible públicamente de un negocio activo.
 *     tags:
 *       - Business
 *     parameters:
 *       - in: path
 *         name: subdomain
 *         required: true
 *         schema:
 *           type: string
 *         description: Subdomain del negocio.
 *     responses:
 *       200:
 *         description: Contenido del negocio obtenido correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BusinessContent'
 *       404:
 *         description: Negocio o contenido no encontrado.
 *       403:
 *         description: Negocio inactivo.
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/public/content/:subdomain',
  businessController.getPublicBusinessContentBySubdomain
);

/**
 * @swagger
 * /business/content:
 *   patch:
 *     summary: Actualizar contenido público de mi negocio
 *     description: Permite al Admin modificar el contenido visible en la página pública del salón.
 *     tags:
 *       - Business
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BusinessContentUpdateInput'
 *     responses:
 *       200:
 *         description: Contenido actualizado correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BusinessContent'
 *       400:
 *         description: Datos de entrada inválidos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (solo Admin).
 *       500:
 *         description: Error interno del servidor.
 */
router.patch(
  '/content',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ body: updateBusinessContentSchema }),
  businessController.updateMyBusinessContent
);

module.exports = router;