// src/routes/sales.routes.js
const express = require('express');
const router = express.Router();

const salesController = require('../controllers/sales.controller');
const authJWT = require('../middlewares/authJWT.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const tenant = require('../middlewares/tenant.middleware');
const validate = require('../middlewares/validate.middleware');

const ROLES = require('../constants/roles');
const salesSchema = require('../validators/sales.schema');

/**
 * @swagger
 * tags:
 *   - name: Sales
 *     description: Gestión de ventas (productos y servicios)
 *
 * components:
 *   schemas:
 *     SaleItemInput:
 *       type: object
 *       description: Producto o servicio incluido en la venta (entrada).
 *       properties:
 *         item_type:
 *           type: string
 *           enum: [PRODUCT, SERVICE]
 *           description: Tipo de ítem de la venta.
 *         product_id:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           description: ID del producto (requerido si item_type = PRODUCT).
 *         service_id:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           description: ID del servicio (requerido si item_type = SERVICE).
 *         quantity:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       required:
 *         - item_type
 *         - quantity
 *
 *     SaleItem:
 *       type: object
 *       description: Detalle de ítem de una venta (respuesta).
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         item_type:
 *           type: string
 *           enum: [PRODUCT, SERVICE]
 *         product_id:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         service_id:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         quantity:
 *           type: integer
 *         unit_price:
 *           type: number
 *           format: float
 *           description: Precio unitario tomado del producto/servicio al momento de la venta.
 *         line_total:
 *           type: number
 *           format: float
 *         product_name:
 *           type: string
 *           nullable: true
 *         service_name:
 *           type: string
 *           nullable: true
 *
 *     Sale:
 *       type: object
 *       description: Venta registrada en el sistema.
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         business_id:
 *           type: string
 *           format: uuid
 *         appointment_id:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         created_by_user:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         status:
 *           type: string
 *           enum: [PAID, VOID]
 *         paid_at:
 *           type: string
 *           format: date-time
 *         total_amount:
 *           type: number
 *           format: float
 *         created_at:
 *           type: string
 *           format: date-time
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/SaleItem'
 *
 *     SaleCreateInput:
 *       type: object
 *       description: Datos para crear una venta (productos y/o servicios).
 *       properties:
 *         appointment_id:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           description: ID de la cita asociada (opcional).
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/SaleItemInput'
 *       required:
 *         - items
 *
 *     SalesListQuery:
 *       type: object
 *       description: Parámetros de filtro para consulta de ventas.
 *       properties:
 *         from:
 *           type: string
 *           format: date-time
 *           description: Fecha/hora inicial (ISO) para filtrar por paid_at (>=).
 *         to:
 *           type: string
 *           format: date-time
 *           description: Fecha/hora final (ISO) para filtrar por paid_at (<).
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         status:
 *           type: integer
 *         message:
 *           type: string
 *         errors:
 *           type: string
 */

/**
 * Todas las rutas de ventas:
 * - Requieren JWT
 * - Respetan el tenant
 * - Solo RECEPTIONIST o ADMIN
 */
router.use(authJWT, tenant, requireRole([ROLES.RECEPTIONIST, ROLES.ADMIN]));

/**
 * @swagger
 * /sales:
 *   post:
 *     summary: Crear venta
 *     description: Registra una venta de productos y/o servicios, opcionalmente asociada a una cita.
 *     tags:
 *       - Sales
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SaleCreateInput'
 *           examples:
 *             soloServicio:
 *               summary: Venta solo de servicio
 *               value:
 *                 appointment_id: "07ba6695-66c3-4bdd-a128-98c17f74ce57"
 *                 items:
 *                   - item_type: SERVICE
 *                     service_id: "9767b7b4-d928-463e-a382-f83f699b77d1"
 *                     quantity: 1
 *
 *             soloProducto:
 *               summary: Venta solo de producto
 *               value:
 *                 items:
 *                   - item_type: PRODUCT
 *                     product_id: "5a365b19-facb-4011-94a2-52708cb8889b"
 *                     quantity: 2
 *
 *             servicioYProducto:
 *               summary: Venta combinada (servicio + producto)
 *               value:
 *                 appointment_id: "07ba6695-66c3-4bdd-a128-98c17f74ce57"
 *                 items:
 *                   - item_type: SERVICE
 *                     service_id: "9767b7b4-d928-463e-a382-f83f699b77d1"
 *                     quantity: 1
 *                   - item_type: PRODUCT
 *                     product_id: "5a365b19-facb-4011-94a2-52708cb8889b"
 *                     quantity: 1
 *     responses:
 *       201:
 *         description: Venta creada correctamente.
 *       400:
 *         description: Datos inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       500:
 *         description: Error interno del servidor.
 */
router.post(
  '/',
  validate({ body: salesSchema.create }),
  salesController.create
);

/**
 * @swagger
 * /sales/from-appointment/{appointmentId}:
 *   post:
 *     summary: Cobrar desde una cita
 *     description: Genera una venta basada en el servicio asociado a una cita específica.
 *     tags:
 *       - Sales
 *     parameters:
 *       - in: path
 *         name: appointmentId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la cita a cobrar.
 *     responses:
 *       201:
 *         description: Venta generada desde la cita correctamente.
 *       400:
 *         description: ID inválido o cita no válida.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       404:
 *         description: Cita no encontrada.
 *       500:
 *         description: Error interno del servidor.
 */
router.post(
  '/from-appointment/:appointmentId',
  validate({ params: salesSchema.fromAppointmentParams }),
  salesController.payFromAppointment
);

/**
 * @swagger
 * /sales:
 *   get:
 *     summary: Listar ventas
 *     description: >
 *       Devuelve las ventas filtradas por rango de fechas (según la fecha de pago, paid_at).
 *       Si no se envían filtros, se devuelven todas las ventas del negocio.
 *     tags:
 *       - Sales
 *     parameters:
 *       - in: query
 *         name: date_from
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *           example: "2026-03-01"
 *         description: >
 *           Fecha inicial (incluida) en formato YYYY-MM-DD.
 *           Ejemplo: date_from=2026-03-01 devuelve ventas desde el 1 de marzo en adelante.
 *       - in: query
 *         name: date_to
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *           example: "2026-03-10"
 *         description: >
 *           Fecha final (incluida) en formato YYYY-MM-DD.
 *           Ejemplo: date_to=2026-03-10 devuelve ventas hasta el 10 de marzo.
 *           Si se envían ambos (date_from y date_to), se devuelve el rango completo.
 *     responses:
 *       200:
 *         description: Lista de ventas obtenida correctamente.
 *       400:
 *         description: Parámetros inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/',
  validate({ query: salesSchema.list }),
  salesController.list
);

/**
 * @swagger
 * /sales/{id}:
 *   get:
 *     summary: Obtener detalle de venta
 *     tags:
 *       - Sales
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la venta.
 *     responses:
 *       200:
 *         description: Venta encontrada.
 *       400:
 *         description: ID inválido.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       404:
 *         description: Venta no encontrada.
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/:id',
  validate({ params: salesSchema.byId }),
  salesController.getById
);

module.exports = router;