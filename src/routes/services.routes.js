// src/routes/services.routes.js
const router = require('express').Router();

const authJWT = require('../middlewares/authJWT.middleware');
const tenant = require('../middlewares/tenant.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const validate = require('../middlewares/validate.middleware');

const ROLES = require('../constants/roles');
const servicesController = require('../controllers/services.controller');
const {
  uuidParamSchema,
  createCategorySchema,
  updateCategorySchema,
  createServiceSchema,
  updateServiceSchema,
  listServicesQuerySchema,
} = require('../validators/services.schema');

/**
 * @swagger
 * /services/public/categories/{subdomain}:
 *   get:
 *     summary: Listar categorías públicas de servicios
 *     description: Devuelve las categorías de servicios configuradas para un negocio activo identificado por su subdomain.
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: subdomain
 *         required: true
 *         schema:
 *           type: string
 *         description: Subdomain del negocio
 *     responses:
 *       200:
 *         description: Lista de categorías obtenida correctamente
 *       404:
 *         description: Negocio no encontrado
 *       403:
 *         description: Negocio inactivo
 */
router.get(
  '/public/categories/:subdomain',
  servicesController.listPublicCategories
);

/**
 * @swagger
 * /services/public/{subdomain}:
 *   get:
 *     summary: Listar servicios públicos del negocio
 *     description: Devuelve los servicios activos visibles públicamente para un negocio identificado por su subdomain.
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: subdomain
 *         required: true
 *         schema:
 *           type: string
 *         description: Subdomain del negocio
 *       - in: query
 *         name: category_id
 *         schema:
 *           type: string
 *         description: Filtrar por una categoría específica
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Buscar servicios por nombre o descripción
 *       - in: query
 *         name: active
 *         schema:
 *           type: boolean
 *         description: Filtrar servicios activos/inactivos
 *     responses:
 *       200:
 *         description: Lista de servicios obtenida correctamente
 *       404:
 *         description: Negocio no encontrado
 *       403:
 *         description: Negocio inactivo
 */
router.get(
  '/public/:subdomain',
  validate({ query: listServicesQuerySchema }),
  servicesController.listPublicServices
);


/**
 * @swagger
 * /services/top:
 *   get:
 *     summary: Listar servicios más solicitados
 *     description: Devuelve la lista de servicios más solicitados del negocio. Disponible para todos los usuarios.
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: subdomain
 *         required: true
 *         schema:
 *           type: string
 *         description: Subdominio del negocio
 *     responses:
 *       200:
 *         description: Lista de servicios obtenida correctamente
 *       404:
 *         description: Negocio no encontrado
 *       403:
 *         description: Negocio inactivo
 */
router.get('/public/:subdomain/top-services', servicesController.listPublicTopServices);

/**
 * @swagger
 * /services/public/{subdomain}/{id}:
 *   get:
 *     summary: Obtener detalle público de un servicio
 *     description: Devuelve el detalle de un servicio activo de un negocio identificado por su subdomain.
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: subdomain
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Detalle del servicio obtenido correctamente
 *       404:
 *         description: Negocio o servicio no encontrado
 *       403:
 *         description: Negocio inactivo
 */
router.get(
  '/public/:subdomain/:id',
  servicesController.getPublicServiceById
);

/**
 * @swagger
 * tags:
 *   name: Services
 *   description: Gestión de servicios y categorías del negocio (ADMIN / RECEPTIONIST)
 */

// ===== CATEGORÍAS =====

/**
 * @swagger
 * /services/categories:
 *   get:
 *     summary: Listar categorías de servicios
 *     description: Devuelve las categorías de servicios configuradas para el negocio. Disponible para ADMIN y RECEPTIONIST.
 *     tags: [Services]
 *     responses:
 *       200:
 *         description: Lista de categorías obtenida correctamente
 *       401:
 *         description: No autorizado
 */
router.get(
  '/categories',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN, ROLES.RECEPTIONIST]),
  servicesController.listCategories
);

/**
 * @swagger
 * /services/categories:
 *   post:
 *     summary: Crear una nueva categoría de servicios
 *     description: Crea una categoría de servicios asociada al negocio y la relaciona con una especialidad existente o definida por el negocio. Solo disponible para ADMIN.
 *     tags: [Services]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - required_specialty
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Uñas"
 *               required_specialty:
 *                 type: string
 *                 example: "Manicurista"
 *                 description: Especialidad del profesional que atenderá esta categoría
 *     responses:
 *       201:
 *         description: Categoría creada correctamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 */
router.post(
  '/categories',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ body: createCategorySchema }),
  servicesController.createCategory
);

/**
 * @swagger
 * /services/categories/{id}:
 *   patch:
 *     summary: Actualizar una categoría de servicios
 *     description: Modifica los datos de una categoría asociada al negocio. Solo disponible para ADMIN.
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la categoría
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Uñas"
 *               required_specialty:
 *                 type: string
 *                 example: "Manicurista"
 *                 description: Especialidad relacionada a la categoría
 *     responses:
 *       200:
 *         description: Categoría actualizada correctamente
 *       404:
 *         description: Categoría no encontrada
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 */
router.patch(
  '/categories/:id',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ params: uuidParamSchema, body: updateCategorySchema }),
  servicesController.updateCategory
);

// ===== SERVICIOS =====

/**
 * @swagger
 * /services:
 *   get:
 *     summary: Listar servicios del negocio
 *     description: Devuelve la lista de servicios asociados al negocio. Disponible para ADMIN y RECEPTIONIST.
 *     tags: [Services]
 *     parameters:
 *       - in: query
 *         name: category_id
 *         schema:
 *           type: string
 *         description: Filtrar por una categoría específica
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Texto para buscar por nombre o descripción
 *       - in: query
 *         name: active
 *         schema:
 *           type: boolean
 *         description: Filtrar por servicios activos/inactivos
 *     responses:
 *       200:
 *         description: Lista de servicios obtenida correctamente
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autorizado
 */
router.get(
  '/',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN, ROLES.RECEPTIONIST]),
  validate({ query: listServicesQuerySchema }),
  servicesController.listServices
);

/**
 * @swagger
 * /services:
 *   post:
 *     summary: Crear un nuevo servicio
 *     description: Crea un servicio asociado al negocio. Solo disponible para ADMIN.
 *     tags: [Services]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - category_id
 *               - name
 *               - duration_minutes
 *               - price
 *             properties:
 *               category_id:
 *                 type: string
 *                 example: "b5a4c8e0-1234-4567-890a-bcdef0123456"
 *               name:
 *                 type: string
 *                 example: "Corte de cabello mujer"
 *               description:
 *                 type: string
 *                 example: "Corte, lavado y secado incluido"
 *               duration_minutes:
 *                 type: integer
 *                 example: 60
 *               price:
 *                 type: number
 *                 example: 15000
 *               is_active:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Servicio creado correctamente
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
  validate({ body: createServiceSchema }),
  servicesController.createService
);

/**
 * @swagger
 * /services/{id}:
 *   patch:
 *     summary: Actualizar un servicio existente
 *     description: Modifica los datos de un servicio del negocio. Solo disponible para ADMIN.
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del servicio
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Campos del servicio a actualizar
 *             properties:
 *               category_id:
 *                 type: string
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               duration_minutes:
 *                 type: integer
 *               price:
 *                 type: number
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Servicio actualizado correctamente
 *       404:
 *         description: Servicio no encontrado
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
  validate({ params: uuidParamSchema, body: updateServiceSchema }),
  servicesController.updateService
);

module.exports = router;