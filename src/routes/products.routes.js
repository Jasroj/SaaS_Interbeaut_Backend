// src/routes/products.routes.js
const router = require('express').Router();

const authJWT = require('../middlewares/authJWT.middleware');
const tenant = require('../middlewares/tenant.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const validate = require('../middlewares/validate.middleware');

const ROLES = require('../constants/roles');
const productsController = require('../controllers/products.controller');
const {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
} = require('../validators/products.schema');

/**
 * @swagger
 * /products/public/{subdomain}:
 *   get:
 *     summary: Listar productos públicos de un negocio
 *     description: Devuelve la lista de productos activos visibles públicamente para un negocio identificado por su subdomain.
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: subdomain
 *         required: true
 *         schema:
 *           type: string
 *         description: Subdomain del negocio
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Texto para buscar por nombre o descripción del producto
 *       - in: query
 *         name: active
 *         schema:
 *           type: boolean
 *         description: Filtrar productos activos o inactivos
 *     responses:
 *       200:
 *         description: Lista de productos obtenida correctamente
 *       404:
 *         description: Negocio no encontrado
 *       403:
 *         description: Negocio inactivo
 */
router.get(
  '/public/:subdomain',
  validate({ query: listProductsQuerySchema }),
  productsController.listPublic
);

/**
 * @swagger
 * /products/public/{subdomain}/top-products:
 *   get:
 *     summary: Obtener productos públicos ordenados por más vendidos
 *     description: >
 *       Devuelve los productos activos de un negocio público, ordenados desde el más vendido
 *       hasta el menos vendido o no vendido. Si un producto nunca se ha vendido, igual se incluye
 *       en el resultado. El negocio se identifica por su subdominio.
 *     tags: [Products]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: subdomain
 *         required: true
 *         schema:
 *           type: string
 *         description: Subdominio público del negocio.
 *         example: luxy-nails
 *     responses:
 *       200:
 *         description: Productos públicos ordenados correctamente.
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
 *                   example: Productos públicos más vendidos obtenidos correctamente.
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       business_id:
 *                         type: string
 *                         format: uuid
 *                       name:
 *                         type: string
 *                       description:
 *                         type: string
 *                         nullable: true
 *                       price:
 *                         type: number
 *                         example: 10000
 *                       stock:
 *                         type: integer
 *                         example: 5
 *                       is_active:
 *                         type: boolean
 *                       total_sold:
 *                         type: integer
 *                         example: 12
 *                       main_image_url:
 *                         type: string
 *                         nullable: true
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       updated_at:
 *                         type: string
 *                         format: date-time
 *       404:
 *         description: Negocio no encontrado.
 *       403:
 *         description: Negocio inactivo.
 */
router.get('/public/:subdomain/top-products', productsController.listPublicTopProducts);

/**
 * @swagger
 * /products/public/{subdomain}/{id}:
 *   get:
 *     summary: Obtener detalle público de un producto
 *     description: Devuelve el detalle de un producto activo de un negocio identificado por su subdomain.
 *     tags: [Products]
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
 *         description: Detalle del producto obtenido correctamente
 *       404:
 *         description: Negocio o producto no encontrado
 *       403:
 *         description: Negocio inactivo
 */
router.get(
  '/public/:subdomain/:id',
  productsController.getPublicById
);

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Gestión de productos del negocio (ADMIN)
 */

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Listar productos del negocio
 *     description: Devuelve la lista de productos asociados al negocio del ADMIN autenticado.
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Texto para buscar por nombre o descripción
 *       - in: query
 *         name: active
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado activo/inactivo
 *     responses:
 *       200:
 *         description: Lista de productos obtenida correctamente
 *       401:
 *         description: No autorizado
 */
router.get(
  '/',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN, ROLES.RECEPTIONIST]),
  validate({ query: listProductsQuerySchema }),
  productsController.list
);


/**
 * @swagger
 * /products:
 *   post:
 *     summary: Crear un nuevo producto
 *     description: Crea un producto asociado al negocio del ADMIN autenticado.
 *     tags: [Products]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *             properties:
 *               name:
 *                 type: string
 *                 example: Shampoo hidratante
 *               description:
 *                 type: string
 *                 example: Shampoo profesional para cabello seco
 *               price:
 *                 type: number
 *                 example: 7500
 *               stock:
 *                 type: integer
 *                 example: 20
 *               is_active:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Producto creado correctamente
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
  validate({ body: createProductSchema }),
  productsController.create
);

/**
 * @swagger
 * /products/{id}:
 *   patch:
 *     summary: Actualizar un producto existente
 *     description: Permite modificar los datos de un producto del negocio del ADMIN autenticado.
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del producto
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Campos del producto a actualizar
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               stock:
 *                 type: integer
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Producto actualizado correctamente
 *       404:
 *         description: Producto no encontrado
 *       401:
 *         description: No autorizado
 */
router.patch(
  '/:id',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ body: updateProductSchema }),
  productsController.update
);

module.exports = router;
