// src/routes/users.routes.js
const router = require('express').Router();

const authJWT = require('../middlewares/authJWT.middleware');
const tenant = require('../middlewares/tenant.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const validate = require('../middlewares/validate.middleware');

const ROLES = require('../constants/roles');
const usersController = require('../controllers/users.controller');
const {
  createUserSchema,
  updateUserSchema,
  updatePasswordSchema,
  listUsersQuerySchema,
  updateMyProfileSchema,
  updateMyPasswordSchema,
} = require('../validators/users.schema');

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Gestión de usuarios internos del negocio y perfil del usuario autenticado
 */

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Listar usuarios del negocio
 *     description: Devuelve la lista de usuarios (ADMIN y RECEPTIONIST) asociados al negocio del ADMIN autenticado.
 *     tags: [Users]
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [ADMIN, RECEPTIONIST]
 *         description: Filtrar por rol.
 *       - in: query
 *         name: active
 *         schema:
 *           type: string
 *           enum: [true, false]
 *         description: Filtrar por usuarios activos/inactivos.
 *     responses:
 *       200:
 *         description: Lista de usuarios obtenida correctamente
 *       401:
 *         description: No autorizado
 */
router.get(
  '/',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ query: listUsersQuerySchema }),
  usersController.list
);

/**
 * @swagger
 * /users:
 *   post:
 *     summary: Crear un nuevo usuario del negocio
 *     description: Crea un usuario interno del salón (recepcionista) asociado al negocio del ADMIN autenticado. El rol se asigna automáticamente como RECEPTIONIST.
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - first_name
 *               - last_name
 *               - email
 *               - password
 *             properties:
 *               first_name:
 *                 type: string
 *                 example: "Laura"
 *               last_name:
 *                 type: string
 *                 example: "Gómez"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "laura.recepcion@salon.com"
 *               password:
 *                 type: string
 *                 example: "temporal123"
 *               is_active:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Usuario creado correctamente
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
  validate({ body: createUserSchema }),
  usersController.create
);

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Obtener mi perfil
 *     description: Devuelve la información del usuario autenticado a partir del token JWT enviado en el header Authorization.
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Perfil obtenido correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Perfil obtenido correctamente.
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     business_id:
 *                       type: string
 *                       format: uuid
 *                       nullable: true
 *                     role:
 *                       type: string
 *                       enum: [SUPERADMIN, ADMIN, RECEPTIONIST]
 *                     first_name:
 *                       type: string
 *                     last_name:
 *                       type: string
 *                     email:
 *                       type: string
 *                       format: email
 *                     is_active:
 *                       type: boolean
 *                     must_change_password:
 *                       type: boolean
 *                     last_login_at:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *       401:
 *         description: No autenticado o token inválido.
 *       404:
 *         description: Usuario no encontrado.
 */
router.get(
  '/me',
  authJWT,
  usersController.getMe
);

/**
 * @swagger
 * /users/me:
 *   patch:
 *     summary: Actualizar mi perfil
 *     description: Permite al usuario autenticado actualizar sus propios datos básicos, como nombre, apellido y correo electrónico.
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Campos permitidos para actualizar el perfil propio.
 *             properties:
 *               first_name:
 *                 type: string
 *                 example: "Cristina"
 *               last_name:
 *                 type: string
 *                 example: "Villalobos"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "cristina@interbeaut.com"
 *     responses:
 *       200:
 *         description: Perfil actualizado correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Perfil actualizado correctamente.
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     business_id:
 *                       type: string
 *                       format: uuid
 *                       nullable: true
 *                     role:
 *                       type: string
 *                       enum: [SUPERADMIN, ADMIN, RECEPTIONIST]
 *                     first_name:
 *                       type: string
 *                     last_name:
 *                       type: string
 *                     email:
 *                       type: string
 *                       format: email
 *                     is_active:
 *                       type: boolean
 *                     must_change_password:
 *                       type: boolean
 *                     last_login_at:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *       400:
 *         description: Datos inválidos.
 *       401:
 *         description: No autenticado o token inválido.
 *       404:
 *         description: Usuario no encontrado.
 *       409:
 *         description: Ya existe un usuario con ese correo.
 */
router.patch(
  '/me',
  authJWT,
  validate({ body: updateMyProfileSchema }),
  usersController.updateMe
);

/**
 * @swagger
 * /users/me/password:
 *   patch:
 *     summary: Cambiar mi contraseña
 *     description: Permite al usuario autenticado cambiar su propia contraseña validando primero su contraseña actual.
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - current_password
 *               - new_password
 *             properties:
 *               current_password:
 *                 type: string
 *                 example: "claveActual123"
 *               new_password:
 *                 type: string
 *                 example: "nuevaClave123"
 *     responses:
 *       200:
 *         description: Contraseña actualizada correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Contraseña actualizada correctamente.
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     business_id:
 *                       type: string
 *                       format: uuid
 *                       nullable: true
 *                     role:
 *                       type: string
 *                       enum: [SUPERADMIN, ADMIN, RECEPTIONIST]
 *                     first_name:
 *                       type: string
 *                     last_name:
 *                       type: string
 *                     email:
 *                       type: string
 *                       format: email
 *                     is_active:
 *                       type: boolean
 *                     must_change_password:
 *                       type: boolean
 *                     last_login_at:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *       400:
 *         description: Datos inválidos o contraseña actual incorrecta.
 *       401:
 *         description: No autenticado o token inválido.
 *       404:
 *         description: Usuario no encontrado.
 */
router.patch(
  '/me/password',
  authJWT,
  validate({ body: updateMyPasswordSchema }),
  usersController.updateMyPassword
);

/**
 * @swagger
 * /users/{id}:
 *   patch:
 *     summary: Actualizar datos de un usuario
 *     description: Permite modificar los datos de un usuario interno (nombre, correo, estado, etc.). No permite cambiar el rol.
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Campos del usuario a actualizar
 *             properties:
 *               first_name:
 *                 type: string
 *               last_name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               is_active:
 *                 type: boolean
 *               must_change_password:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Usuario actualizado correctamente
 *       404:
 *         description: Usuario no encontrado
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
  validate({ body: updateUserSchema }),
  usersController.update
);

/**
 * @swagger
 * /users/{id}/password:
 *   patch:
 *     summary: Actualizar la contraseña de un usuario
 *     description: Permite al ADMIN cambiar la contraseña de un usuario interno del negocio (por ejemplo, reestablecer la contraseña de la recepcionista).
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - new_password
 *             properties:
 *               new_password:
 *                 type: string
 *                 example: "nuevaClave123"
 *     responses:
 *       200:
 *         description: Contraseña actualizada correctamente
 *       404:
 *         description: Usuario no encontrado
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 */
router.patch(
  '/:id/password',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ body: updatePasswordSchema }),
  usersController.updatePassword
);


module.exports = router;
