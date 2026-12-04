// src/routes/media.routes.js
const express = require('express');
const router = express.Router();

const mediaController = require('../controllers/media.controller');
const authJWT = require('../middlewares/authJWT.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const tenant = require('../middlewares/tenant.middleware');
const validate = require('../middlewares/validate.middleware');
const ROLES = require('../constants/roles');
const mediaSchema = require('../validators/media.schema');
const upload = require('../libs/upload');

/**
 * @swagger
 * tags:
 *   - name: Media
 *     description: Gestión de archivos (logo, imágenes de servicios y productos)
 *
 * components:
 *   schemas:
 *     MediaFile:
 *       type: object
 *       description: Archivo almacenado en el sistema (con metadatos).
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         businessId:
 *           type: string
 *           format: uuid
 *           description: ID del negocio propietario del archivo.
 *         entityType:
 *           type: string
 *           description: Tipo de entidad a la que está asociado el archivo.
 *           enum: [BUSINESS, SERVICE, PRODUCT]
 *         entityId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           description: ID de la entidad asociada (servicio o producto). Para BUSINESS puede ser null.
 *         filename:
 *           type: string
 *           description: Nombre del archivo en el sistema.
 *         originalName:
 *           type: string
 *           description: Nombre original del archivo subido.
 *         mimeType:
 *           type: string
 *           description: Tipo MIME del archivo.
 *         size:
 *           type: integer
 *           description: Tamaño del archivo en bytes.
 *         url:
 *           type: string
 *           format: uri
 *           description: URL pública o interna para acceder al archivo.
 *         createdAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - id
 *         - businessId
 *         - entityType
 *         - filename
 *         - mimeType
 *         - size
 *         - url
 *
 *     MediaUploadMetaInput:
 *       type: object
 *       description: Metadatos enviados junto al archivo en el formulario.
 *       properties:
 *         entityType:
 *           type: string
 *           enum: [BUSINESS, SERVICE, PRODUCT]
 *           description: Tipo de entidad a asociar.
 *         entityId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           description: >
 *             ID de la entidad asociada.  
 *             Requerido para SERVICE/PRODUCT.  
 *             Opcional para BUSINESS (por ejemplo, logo o imágenes generales del negocio).
 *       required:
 *         - entityType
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
 * Todas las rutas de media son privadas:
 * - Requieren JWT
 * - Respetan el tenant del negocio
 * - Solo ADMIN del salón o SUPERADMIN
 */
router.use(
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN, ROLES.SUPERADMIN])
);

/**
 * @swagger
 * /media/upload:
 *   post:
 *     summary: Subir archivo de media
 *     description: >
 *       Sube un archivo (logo, imagen de servicio o producto) y lo asocia a una entidad del negocio.  
 *       Solo disponible para **ADMIN** del salón o **SUPERADMIN**.
 *     tags:
 *       - Media
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Archivo a subir.
 *               entityType:
 *                 type: string
 *                 enum: [BUSINESS, SERVICE, PRODUCT]
 *                 description: Tipo de entidad a asociar.
 *               entityId:
 *                 type: string
 *                 format: uuid
 *                 description: >
 *                   ID de la entidad (requerido para SERVICE/PRODUCT, opcional para BUSINESS).
 *             required:
 *               - file
 *               - entityType
 *     responses:
 *       201:
 *         description: Archivo subido correctamente.
 *       400:
 *         description: Datos inválidos o archivo no proporcionado.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (solo Admin / Superadmin).
 *       500:
 *         description: Error interno del servidor.
 */
router.post(
  '/upload',
  upload.single('file'),
  validate(mediaSchema.uploadMeta, 'body'),
  mediaController.uploadFile
);

/**
 * IMPORTANTE: rutas específicas ANTES de "/:id"
 */

/**
 * @swagger
 * /media/business:
 *   get:
 *     summary: Obtener media del negocio actual
 *     description: Devuelve el logo/imagen principal del negocio del token (tenant).
 *     tags:
 *       - Media
 *     responses:
 *       200:
 *         description: Media del negocio.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/business',
  mediaController.getBusinessMedia
);

/**
 * @swagger
 * /media/service/{serviceId}:
 *   get:
 *     summary: Listar media asociada a un servicio
 *     description: Devuelve las imágenes asociadas a un servicio específico del negocio.
 *     tags:
 *       - Media
 *     parameters:
 *       - in: path
 *         name: serviceId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del servicio.
 *     responses:
 *       200:
 *         description: Lista de archivos del servicio.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/service/:serviceId',
  validate(mediaSchema.byServiceParams, 'params'),
  mediaController.getServiceMedia
);

/**
 * @swagger
 * /media/product/{productId}:
 *   get:
 *     summary: Listar media asociada a un producto
 *     description: Devuelve las imágenes asociadas a un producto específico del negocio.
 *     tags:
 *       - Media
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del producto.
 *     responses:
 *       200:
 *         description: Lista de archivos del producto.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/product/:productId',
  validate(mediaSchema.byProductParams, 'params'),
  mediaController.getProductMedia
);

/**
 * @swagger
 * /media/{id}:
 *   get:
 *     summary: Obtener información de un archivo de media
 *     description: Devuelve los metadatos del archivo y su URL de acceso.
 *     tags:
 *       - Media
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del archivo de media.
 *     responses:
 *       200:
 *         description: Archivo encontrado.
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       404:
 *         description: Archivo no encontrado.
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/:id',
  validate(mediaSchema.byId, 'params'),
  mediaController.getFileById
);

/**
 * @swagger
 * /media/{id}:
 *   delete:
 *     summary: Eliminar archivo de media
 *     description: Elimina un archivo asociado a un negocio, servicio o producto.
 *     tags:
 *       - Media
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del archivo de media a eliminar.
 *     responses:
 *       204:
 *         description: Archivo eliminado correctamente (sin contenido).
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado.
 *       404:
 *         description: Archivo no encontrado.
 *       500:
 *         description: Error interno del servidor.
 */
router.delete(
  '/:id',
  validate(mediaSchema.byId, 'params'),
  mediaController.deleteFile
);

module.exports = router;