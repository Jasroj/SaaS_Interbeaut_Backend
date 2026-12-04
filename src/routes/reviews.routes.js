// src/routes/reviews.routes.js
const express = require('express');
const router = express.Router();

const reviewsController = require('../controllers/reviews.controller');
const authJWT = require('../middlewares/authJWT.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const tenant = require('../middlewares/tenant.middleware');
const validate = require('../middlewares/validate.middleware');
const ROLES = require('../constants/roles');
const reviewsSchema = require('../validators/reviews.schema');

/**
 * @swagger
 * /reviews/public/{subdomain}:
 *   get:
 *     summary: Listar reseñas públicas de un negocio
 *     description: Devuelve las reseñas visibles públicamente de un negocio activo identificado por su subdomain.
 *     tags:
 *       - Reviews
 *     security: []
 *     parameters:
 *       - in: path
 *         name: subdomain
 *         required: true
 *         schema:
 *           type: string
 *         description: Subdomain del negocio
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *         description: Cantidad de elementos a devolver
 *       - in: query
 *         name: offset
 *         required: false
 *         schema:
 *           type: integer
 *         description: Cantidad de elementos a saltar
 *     responses:
 *       200:
 *         description: Reseñas públicas obtenidas correctamente
 *       404:
 *         description: Negocio no encontrado
 *       403:
 *         description: Negocio inactivo
 */
router.get(
  '/public/:subdomain',
  validate({ query: reviewsSchema.list }),
  reviewsController.listPublic
);

/**
 * @swagger
 * /reviews/public/{subdomain}:
 *   post:
 *     summary: Crear reseña pública de un negocio
 *     description: Permite a un visitante registrar una reseña pública para un negocio activo identificado por subdomain.
 *     tags:
 *       - Reviews
 *     security: []
 *     parameters:
 *       - in: path
 *         name: subdomain
 *         required: true
 *         schema:
 *           type: string
 *         description: Subdomain del negocio
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReviewCreateInput'
 *     responses:
 *       201:
 *         description: Reseña pública creada correctamente
 *       404:
 *         description: Negocio no encontrado
 *       403:
 *         description: Negocio inactivo
 */
router.post(
  '/public/:subdomain',
  validate({ body: reviewsSchema.create }),
  reviewsController.createPublic
);

/**
 * @swagger
 * tags:
 *   - name: Reviews
 *     description: Gestión de reseñas de clientes sobre el salón / servicios
 *
 * components:
 *   schemas:
 *     Review:
 *       type: object
 *       description: Reseña registrada por un cliente sobre el salón o un servicio.
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         business_id:
 *           type: string
 *           format: uuid
 *           description: Negocio al que pertenece la reseña.
 *         client_name:
 *           type: string
 *           nullable: true
 *           description: Nombre del cliente que deja la reseña (opcional).
 *         comment:
 *           type: string
 *           description: Comentario libre del cliente.
 *         is_visible:
 *           type: boolean
 *           description: Indica si la reseña es visible públicamente.
 *         created_at:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - business_id
 *         - comment
 *         - is_visible
 *
 *     ReviewCreateInput:
 *       type: object
 *       description: Datos requeridos para crear una reseña.
 *       properties:
 *         client_name:
 *           type: string
 *           nullable: true
 *           description: Nombre del cliente (opcional).
 *           example: "María Pérez"
 *         comment:
 *           type: string
 *           description: Comentario del cliente.
 *           example: "Excelente servicio, muy recomendado."
 *         is_visible:
 *           type: boolean
 *           description: Indica si la reseña queda visible desde el momento de creación.
 *           example: true
 *       required:
 *         - comment
 *
 *     ReviewUpdateInput:
 *       type: object
 *       description: Campos permitidos para actualizar el contenido de una reseña.
 *       properties:
 *         client_name:
 *           type: string
 *           nullable: true
 *           example: "María Pérez"
 *         comment:
 *           type: string
 *           example: "Actualizamos el comentario después de resolver el problema."
 *         is_visible:
 *           type: boolean
 *           example: false
 *       example:
 *         client_name: "María Pérez"
 *         comment: "Actualizamos el comentario después de resolver el problema."
 *         is_visible: false
 *
 *     ReviewVisibilityUpdateInput:
 *       type: object
 *       description: Datos para cambiar la visibilidad de una reseña.
 *       properties:
 *         is_visible:
 *           type: boolean
 *           description: Nuevo estado de visibilidad.
 *           example: true
 *       required:
 *         - is_visible
 *
 *     ReviewsListQuery:
 *       type: object
 *       description: Parámetros de filtro para listar reseñas.
 *       properties:
 *         only_visible:
 *           type: boolean
 *           description: Si es true, solo devuelve reseñas visibles.
 *         limit:
 *           type: integer
 *           minimum: 0
 *           maximum: 200
 *           description: Cantidad de registros a devolver.
 *         offset:
 *           type: integer
 *           minimum: 0
 *           description: Número de registros a saltar (paginación).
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
 * Todas las rutas de reseñas:
 * - Requieren JWT
 * - Respetan el tenant del negocio
 * - Solo RECEPTIONIST o ADMIN
 */
router.use(authJWT, tenant, requireRole([ROLES.RECEPTIONIST, ROLES.ADMIN]));

/**
 * @swagger
 * /reviews:
 *   post:
 *     summary: Crear reseña
 *     description: Crea una nueva reseña asociada al negocio autenticado.
 *     tags:
 *       - Reviews
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReviewCreateInput'
 *     responses:
 *       201:
 *         description: Reseña creada correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: integer
 *                   example: 201
 *                 message:
 *                   type: string
 *                   example: "Reseña creada."
 *                 data:
 *                   $ref: '#/components/schemas/Review'
 *       400:
 *         description: Datos de entrada inválidos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (solo Recepcionista / Admin).
 *       500:
 *         description: Error interno del servidor.
 */
router.post('/', validate({ body: reviewsSchema.create }), reviewsController.create);

/**
 * @swagger
 * /reviews:
 *   get:
 *     summary: Listar reseñas
 *     description: Lista reseñas del negocio autenticado, con filtros opcionales.
 *     tags:
 *       - Reviews
 *     parameters:
 *       - in: query
 *         name: is_visible
 *         required: false
 *         schema:
 *           type: boolean
 *         description: Filtra por visibilidad (true = visibles, false = no visibles).
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *         description: Cantidad de elementos a devolver (máx. 200).
 *       - in: query
 *         name: offset
 *         required: false
 *         schema:
 *           type: integer
 *         description: Cantidad de elementos a saltar (paginación).
 *     responses:
 *       200:
 *         description: Lista de reseñas obtenida correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: "Reseñas obtenidas."
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Review'
 *       400:
 *         description: Parámetros inválidos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (solo Recepcionista / Admin).
 *       500:
 *         description: Error interno del servidor.
 */
router.get('/', validate({ query: reviewsSchema.list }), reviewsController.list);

/**
 * @swagger
 * /reviews/{id}:
 *   get:
 *     summary: Obtener detalle de una reseña
 *     tags:
 *       - Reviews
 *     description: Devuelve el detalle de una reseña específica.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la reseña.
 *     responses:
 *       200:
 *         description: Reseña encontrada.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: "Detalle de reseña."
 *                 data:
 *                   $ref: '#/components/schemas/Review'
 *       400:
 *         description: ID inválido.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       404:
 *         description: Reseña no encontrada.
 *       500:
 *         description: Error interno del servidor.
 */
router.get('/:id', validate({ params: reviewsSchema.byId }), reviewsController.getById);

/**
 * @swagger
 * /reviews/{id}:
 *   patch:
 *     summary: Actualizar reseña
 *     description: Permite actualizar el nombre del cliente, comentario y/o visibilidad de una reseña.
 *     tags:
 *       - Reviews
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la reseña a actualizar.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReviewUpdateInput'
 *     responses:
 *       200:
 *         description: Reseña actualizada correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: "Reseña actualizada."
 *                 data:
 *                   $ref: '#/components/schemas/Review'
 *       400:
 *         description: ID o datos inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       404:
 *         description: Reseña no encontrada.
 *       500:
 *         description: Error interno del servidor.
 */
router.patch(
  '/:id',
  validate({ params: reviewsSchema.update, body: reviewsSchema.updateBody }),
  reviewsController.update
);

/**
 * @swagger
 * /reviews/{id}/visibility:
 *   patch:
 *     summary: Cambiar visibilidad de una reseña
 *     description: Permite marcar una reseña como visible/no visible (para control de lo que se muestra públicamente).
 *     tags:
 *       - Reviews
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la reseña.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReviewVisibilityUpdateInput'
 *     responses:
 *       200:
 *         description: Visibilidad actualizada correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: "Visibilidad actualizada."
 *                 data:
 *                   $ref: '#/components/schemas/Review'
 *       400:
 *         description: Datos inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       404:
 *         description: Reseña no encontrada.
 *       500:
 *         description: Error interno del servidor.
 */
router.patch(
  '/:id/visibility',
  validate({ params: reviewsSchema.visibility, body: reviewsSchema.visibilityBody }),
  reviewsController.changeVisibility
);

/**
 * @swagger
 * /reviews/{id}:
 *   delete:
 *     summary: Eliminar reseña
 *     tags:
 *       - Reviews
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la reseña a eliminar.
 *     responses:
 *       200:
 *         description: Reseña eliminada correctamente.
 *       400:
 *         description: ID inválido.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       404:
 *         description: Reseña no encontrada.
 *       500:
 *         description: Error interno del servidor.
 */
router.delete('/:id', validate({ params: reviewsSchema.byId }), reviewsController.remove);

module.exports = router;