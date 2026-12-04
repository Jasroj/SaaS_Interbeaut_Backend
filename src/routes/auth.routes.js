const router = require('express').Router();

const authController = require('../controllers/auth.controller');
const validate = require('../middlewares/validate.middleware');
const authJWT = require('../middlewares/authJWT.middleware');

const { loginSchema } = require('../validators/auth.schema');

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Autenticación y manejo de sesión (Access Token + Refresh Token con cookies httpOnly)
 */

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Iniciar sesión
 *     description: >
 *       Autentica un usuario con email y contraseña.
 *       Devuelve un access token en el body y establece un refresh token en una cookie httpOnly.
 *
 *       El login requiere indicar el contexto:
 *       - SUPERADMIN: solo permite acceso a usuarios con rol SUPERADMIN.
 *       - PUBLIC_BUSINESS: solo permite acceso a usuarios ADMIN o RECEPTIONIST
 *         del negocio asociado al subdominio enviado.
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - login_context
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: superadmin@interbeaut.com
 *               password:
 *                 type: string
 *                 example: superadmin123
 *               login_context:
 *                 type: string
 *                 enum: [SUPERADMIN, PUBLIC_BUSINESS]
 *                 example: SUPERADMIN
 *                 description: Contexto desde donde se está intentando iniciar sesión.
 *               subdomain:
 *                 type: string
 *                 nullable: true
 *                 example: luxynails
 *                 description: >
 *                   Obligatorio cuando login_context es PUBLIC_BUSINESS.
 *                   Indica el subdominio del negocio donde se intenta iniciar sesión.
 *           examples:
 *             superadminLogin:
 *               summary: Login de superadmin
 *               value:
 *                 email: superadmin@interbeaut.com
 *                 password: superadmin123
 *                 login_context: SUPERADMIN
 *             businessLogin:
 *               summary: Login de administrador o recepcionista en negocio público
 *               value:
 *                 email: admin@luxynails.com
 *                 password: admin123
 *                 login_context: PUBLIC_BUSINESS
 *                 subdomain: luxynails
 *     responses:
 *       200:
 *         description: Inicio de sesión exitoso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     role:
 *                       type: string
 *                     business_id:
 *                       type: string
 *                       nullable: true
 *                     first_name:
 *                       type: string
 *                     last_name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     must_change_password:
 *                       type: boolean
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Credenciales inválidas
 *       403:
 *         description: Acceso no autorizado para ese contexto de login
 *       404:
 *         description: Negocio no encontrado para el subdominio enviado
 */
router.post('/login', validate({ body: loginSchema }), authController.login);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Refrescar sesión
 *     description: >
 *       Genera un nuevo access token usando el refresh token almacenado en cookie httpOnly.
 *       No requiere Authorization header.
 *     tags: [Auth]
 *     security: []  # No usa Bearer, usa cookie
 *     responses:
 *       200:
 *         description: Token renovado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:
 *                   type: string
 *                 user:
 *                   type: object
 *       401:
 *         description: Refresh token inválido o expirado
 */
router.post('/refresh', authController.refresh);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Cerrar sesión
 *     description: >
 *       Revoca el refresh token actual y elimina la cookie de sesión.
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Sesión cerrada correctamente
 */
router.post('/logout', authController.logout);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Obtener usuario autenticado
 *     description: >
 *       Devuelve la información del usuario autenticado a partir del access token enviado en el header Authorization.
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Información del usuario autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *       401:
 *         description: Token inválido o no enviado
 */
router.get('/me', authJWT, authController.me);

module.exports = router;