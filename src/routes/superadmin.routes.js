// src/routes/superadmin.routes.js
const router = require('express').Router();

const authJWT = require('../middlewares/authJWT.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const ROLES = require('../constants/roles');
const validate = require('../middlewares/validate.middleware');
const superadminController = require('../controllers/superadmin.controller');
const {
  uuidParamSchema,
  createBusinessSchema,
  updateBusinessSchema,
  changeBusinessStatusSchema,
  resetAdminPasswordSchema,
  updateAdminSchema,
  updateProfileSchema,
  createAdminForBusinessSchema,
} = require('../validators/superadmin.schema');

/**
 * @swagger
 * tags:
 *   - name: Superadmin
 *     description: Gestión global del sistema (negocios, admins y perfil de superadministrador)
 *
 * components:
 *   schemas:
 *     SuperadminBusinessSummary:
 *       type: object
 *       description: Resumen de un negocio gestionado por el Superadmin.
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *           description: Nombre comercial del salón.
 *         subdomain:
 *           type: string
 *           description: Subdominio único del negocio.
 *           example: "luxy-beauty-studio"
 *         status:
 *           type: string
 *           example: "ACTIVE"
 *         email:
 *           type: string
 *           format: email
 *           description: Correo de contacto del negocio.
 *         phone:
 *           type: string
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
 *         opening_time:
 *           type: string
 *           example: "09:00"
 *           nullable: true
 *         closing_time:
 *           type: string
 *           example: "18:00"
 *           nullable: true
 *         created_at:
 *           type: string
 *           format: date-time
 *         admin_user_id:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           description: ID del primer usuario ADMIN asociado (si existe).
 *         admin_first_name:
 *           type: string
 *           nullable: true
 *         admin_last_name:
 *           type: string
 *           nullable: true
 *         admin_email:
 *           type: string
 *           format: email
 *           nullable: true
 *         admin_is_active:
 *           type: boolean
 *           nullable: true
 *
 *     SuperadminBusinessUpdateInput:
 *       type: object
 *       description: Campos permitidos para actualizar datos de un negocio.
 *       properties:
 *         name:
 *           type: string
 *         subdomain:
 *           type: string
 *           example: "luxy-beauty-studio"
 *           description: Subdominio único del negocio.
 *         status:
 *           type: string
 *           enum: [ACTIVE, INACTIVE]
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
 *         is_configured:
 *           type: boolean
 *         opening_time:
 *           type: string
 *           example: "09:00"
 *         closing_time:
 *           type: string
 *           example: "18:00"
 *
 *     SuperadminBusinessStatusUpdateInput:
 *       type: object
 *       description: Datos para cambiar el estado de un negocio.
 *       properties:
 *         status:
 *           type: string
 *           enum: [ACTIVE, INACTIVE]
 *           example: "INACTIVE"
 *       required:
 *         - status
 *
 *     SuperadminCreateAdminForBusinessInput:
 *       type: object
 *       description: Datos necesarios para crear un usuario ADMIN asociado a un negocio.
 *       properties:
 *         first_name:
 *           type: string
 *         last_name:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *         password:
 *           type: string
 *           description: Contraseña inicial del Admin.
 *         is_active:
 *           type: boolean
 *         must_change_password:
 *           type: boolean
 *       required:
 *         - first_name
 *         - last_name
 *         - email
 *         - password
 *
 *     SuperadminResetAdminPasswordInput:
 *       type: object
 *       description: Datos necesarios para resetear la contraseña de un Admin.
 *       properties:
 *         admin_user_id:
 *           type: string
 *           format: uuid
 *           description: ID del usuario ADMIN cuya contraseña se va a resetear.
 *         new_password:
 *           type: string
 *           description: Nueva contraseña a asignar.
 *         must_change_password:
 *           type: boolean
 *           description: Indica si el Admin debe cambiar la contraseña en el próximo inicio de sesión.
 *       required:
 *         - admin_user_id
 *         - new_password
 *
 *     SuperadminProfile:
 *       type: object
 *       description: Información del perfil del Superadmin autenticado.
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         first_name:
 *           type: string
 *         last_name:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *         role:
 *           type: string
 *           example: "SUPERADMIN"
 *       required:
 *         - id
 *         - first_name
 *         - last_name
 *         - email
 *         - role
 *
 *     SuperadminProfileUpdateInput:
 *       type: object
 *       description: Campos permitidos para actualizar el perfil del Superadmin.
 *       properties:
 *         first_name:
 *           type: string
 *         last_name:
 *           type: string
 *         email:
 *           type: string
 *           format: email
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
 * Todas las rutas de superadmin requieren JWT + rol SUPERADMIN
 */
router.use(authJWT, requireRole([ROLES.SUPERADMIN]));

/**
 * @swagger
 * /superadmin/business:
 *   post:
 *     summary: Crear negocio
 *     description: Crea un nuevo negocio en el sistema. Solo Superadmin. El subdomain se genera automáticamente a partir del nombre del negocio.
 *     tags:
 *       - Superadmin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE]
 *               legal_name:
 *                 type: string
 *               phone:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               address:
 *                 type: string
 *               primary_color:
 *                 type: string
 *               secondary_color:
 *                 type: string
 *               logo_url:
 *                 type: string
 *                 format: uri
 *               subscription_start:
 *                 type: string
 *                 format: date
 *               subscription_end:
 *                 type: string
 *                 format: date
 *               warning_days:
 *                 type: integer
 *               is_configured:
 *                 type: boolean
 *               opening_time:
 *                 type: string
 *                 example: "09:00"
 *                 description: Hora de apertura (HH:MM).
 *               closing_time:
 *                 type: string
 *                 example: "18:00"
 *                 description: Hora de cierre (HH:MM).
 *     responses:
 *       201:
 *         description: Negocio creado correctamente.
 *       400:
 *         description: Datos inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (solo Superadmin).
 *       500:
 *         description: Error interno del servidor.
 */
router.post(
  '/business',
  validate({ body: createBusinessSchema }),
  superadminController.createBusiness
);

/**
 * @swagger
 * /superadmin/business/{id}/admin:
 *   post:
 *     summary: Crear usuario ADMIN para un negocio
 *     description: Crea una cuenta de usuario con rol ADMIN asociada a un negocio existente.
 *     tags:
 *       - Superadmin
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del negocio al que se asociará el Admin.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SuperadminCreateAdminForBusinessInput'
 *     responses:
 *       201:
 *         description: Usuario ADMIN creado correctamente para el negocio.
 *       400:
 *         description: Datos inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       404:
 *         description: Negocio no encontrado.
 *       500:
 *         description: Error interno del servidor.
 */
router.post(
  '/business/:id/admin',
  validate({ params: uuidParamSchema, body: createAdminForBusinessSchema }),
  superadminController.createAdminForBusiness
);

/**
 * @swagger
 * /superadmin/businesses:
 *   get:
 *     summary: Listar todos los negocios
 *     description: Devuelve el listado de negocios registrados en el sistema (vista global del Superadmin).
 *     tags:
 *       - Superadmin
 *     responses:
 *       200:
 *         description: Lista de negocios obtenida correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/SuperadminBusinessSummary'
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       500:
 *         description: Error interno del servidor.
 */
router.get('/businesses', superadminController.getAllBusinesses);

/**
 * @swagger
 * /superadmin/business/{id}:
 *   patch:
 *     summary: Actualizar datos de un negocio
 *     description: Permite modificar información del negocio (datos generales, contacto, etc.).
 *     tags:
 *       - Superadmin
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del negocio a actualizar.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SuperadminBusinessUpdateInput'
 *     responses:
 *       200:
 *         description: Negocio actualizado correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuperadminBusinessSummary'
 *       400:
 *         description: ID o datos inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       404:
 *         description: Negocio no encontrado.
 *       500:
 *         description: Error interno del servidor.
 */
router.patch(
  '/business/:id',
  validate({ params: uuidParamSchema, body: updateBusinessSchema }),
  superadminController.updateBusiness
);

/**
 * @swagger
 * /superadmin/business/{id}/status:
 *   patch:
 *     summary: Cambiar estado de un negocio
 *     description: >
 *       Cambia el estado de un negocio (por ejemplo: ACTIVE o INACTIVE), controlando su acceso al sistema.
 *     tags:
 *       - Superadmin
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del negocio.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SuperadminBusinessStatusUpdateInput'
 *     responses:
 *       200:
 *         description: Estado del negocio actualizado correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuperadminBusinessSummary'
 *       400:
 *         description: Datos inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       404:
 *         description: Negocio no encontrado.
 *       500:
 *         description: Error interno del servidor.
 */
router.patch(
  '/business/:id/status',
  validate({ params: uuidParamSchema, body: changeBusinessStatusSchema }),
  superadminController.changeBusinessStatus
);

/**
 * @swagger
 * /superadmin/admin/reset-password:
 *   post:
 *     summary: Resetear contraseña de un Admin
 *     description: >
 *       Permite al Superadmin resetear la contraseña del Admin de un negocio en caso de pérdida o problemas de acceso.
 *     tags:
 *       - Superadmin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SuperadminResetAdminPasswordInput'
 *     responses:
 *       200:
 *         description: Contraseña reseteada correctamente.
 *       400:
 *         description: Datos inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       404:
 *         description: Admin no encontrado.
 *       500:
 *         description: Error interno del servidor.
 */
router.post(
  '/admin/reset-password',
  validate({ body: resetAdminPasswordSchema }),
  superadminController.resetAdminPassword
);

router.patch(
  '/admin/:id',
  validate({ params: uuidParamSchema, body: updateAdminSchema }),
  superadminController.updateAdmin
);

/**
 * @swagger
 * /superadmin/profile:
 *   get:
 *     summary: Obtener perfil del Superadmin
 *     description: Devuelve la información del Superadmin autenticado.
 *     tags:
 *       - Superadmin
 *     responses:
 *       200:
 *         description: Perfil obtenido correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuperadminProfile'
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       500:
 *         description: Error interno del servidor.
 */
router.get('/profile', superadminController.getProfile);

/**
 * @swagger
 * /superadmin/profile:
 *   patch:
 *     summary: Actualizar perfil del Superadmin
 *     description: Permite actualizar datos básicos del perfil del Superadmin.
 *     tags:
 *       - Superadmin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SuperadminProfileUpdateInput'
 *     responses:
 *       200:
 *         description: Perfil actualizado correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuperadminProfile'
 *       400:
 *         description: Datos inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       500:
 *         description: Error interno del servidor.
 */
router.patch(
  '/profile',
  validate({ body: updateProfileSchema }),
  superadminController.updateProfile
);

module.exports = router;