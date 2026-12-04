// src/routes/clients.routes.js
const express = require('express');
const router = express.Router();

const clientsController = require('../controllers/clients.controller');
const validate = require('../middlewares/validate.middleware');
const authJWT = require('../middlewares/authJWT.middleware');
const tenant = require('../middlewares/tenant.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const ROLES = require('../constants/roles');

const {
  getClientByIdParamsSchema,
  businessIdQuerySchema,
} = require('../validators/clients.schema');

/**
 * Todas las rutas de clientes:
 * - Requieren autenticación JWT
 * - Respetan el tenant del negocio
 * - Solo pueden ser usadas por ADMIN o RECEPTIONIST
 */
router.use(authJWT, tenant, requireRole([ROLES.ADMIN, ROLES.RECEPTIONIST]));

/**
 * @swagger
 * tags:
 *   - name: Clients
 *     description: Gestión de clientes asociados a un negocio (panel interno)
 *
 * components:
 *   schemas:
 *     Client:
 *       type: object
 *       description: Representa un cliente registrado en un negocio.
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         business_id:
 *           type: string
 *           format: uuid
 *         full_name:
 *           type: string
 *         national_id:
 *           type: string
 *         phone:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *         address:
 *           type: string
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - business_id
 *         - full_name
 *         - national_id
 *         - phone
 *         - email
 *         - address
 *
 *     ClientCreateInput:
 *       type: object
 *       description: Datos necesarios para registrar un nuevo cliente.
 *       properties:
 *         business_id:
 *           type: string
 *           format: uuid
 *           example: "2f0d1f28-d3f9-4c0b-9c9b-3f3c2c1b0a9e"
 *         full_name:
 *           type: string
 *           example: "María Pérez"
 *         national_id:
 *           type: string
 *           example: "1-1234-5678"
 *         phone:
 *           type: string
 *           example: "+506 8888-8888"
 *         email:
 *           type: string
 *           format: email
 *           example: "maria.perez@example.com"
 *         address:
 *           type: string
 *           example: "San José, Costa Rica"
 *       required:
 *         - business_id
 *         - full_name
 *         - national_id
 *         - phone
 *         - email
 *         - address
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
 * /clients/{id}:
 *   get:
 *     summary: Obtener cliente por ID
 *     description: Devuelve la información de un cliente específico de un negocio.
 *     tags:
 *       - Clients
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del cliente.
 *       - in: query
 *         name: business_id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del negocio al que pertenece el cliente.
 *     responses:
 *       200:
 *         description: Cliente encontrado.
 *       400:
 *         description: Parámetros inválidos.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       404:
 *         description: Cliente no encontrado.
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/:id',
  validate({ params: getClientByIdParamsSchema, query: businessIdQuerySchema }),
  clientsController.getClientById
);

/**
 * @swagger
 * /clients:
 *   get:
 *     summary: Listar clientes por negocio
 *     description: Devuelve todos los clientes asociados a un negocio específico.
 *     tags:
 *       - Clients
 *     parameters:
 *       - in: query
 *         name: business_id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del negocio.
 *     responses:
 *       200:
 *         description: Lista de clientes obtenida correctamente.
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
  validate({ query: businessIdQuerySchema }),
  clientsController.getClientsByBusiness
);

module.exports = router;