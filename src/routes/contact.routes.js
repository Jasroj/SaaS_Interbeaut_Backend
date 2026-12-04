// src/routes/contact.routes.js
const express = require('express');
const router = express.Router();

const contactController = require('../controllers/contact.controller');
const validate = require('../middlewares/validate.middleware');
const authJWT = require('../middlewares/authJWT.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const ROLES = require('../constants/roles');

const {
  createContactMessageSchema,
  contactIdParamsSchema,
} = require('../validators/contact.schema');

/**
 * @swagger
 * tags:
 *   - name: Contact
 *     description: Formulario de contacto público y gestión de mensajes (Superadmin)
 *
 * components:
 *   schemas:
 *     ContactMessage:
 *       type: object
 *       description: Mensaje enviado desde el formulario público de contacto.
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         full_name:
 *           type: string
 *           description: Nombre de la persona que envía el mensaje.
 *         last_name:
 *           type: string
 *           description: Apellidos de la persona que envía el mensaje.
 *         email:
 *           type: string
 *           format: email
 *           description: Correo de contacto.
 *         phone:
 *           type: string
 *           description: Teléfono de contacto.
 *         subject:
 *           type: string
 *           description: Asunto del mensaje.
 *         message:
 *           type: string
 *           description: Contenido del mensaje.
 *         created_at:
 *           type: string
 *           format: date-time
 *           description: Fecha y hora en que se recibió el mensaje.
 *       required:
 *         - id
 *         - full_name
 *         - last_name
 *         - email
 *         - phone
 *         - subject
 *         - message
 *
 *     ContactMessageCreateInput:
 *       type: object
 *       description: Datos requeridos para enviar un mensaje desde el formulario público.
 *       properties:
 *         full_name:
 *           type: string
 *           description: Nombre de la persona que envía el mensaje.
 *         last_name:
 *           type: string
 *           description: Apellidos de la persona que envía el mensaje.
 *         email:
 *           type: string
 *           format: email
 *           description: Correo de contacto.
 *         phone:
 *           type: string
 *           description: Teléfono de contacto.
 *         subject:
 *           type: string
 *           description: Asunto del mensaje.
 *         message:
 *           type: string
 *           description: Contenido del mensaje.
 *       required:
 *         - full_name
 *         - last_name
 *         - email
 *         - phone
 *         - subject
 *         - message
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

// ==============================
// RUTA PÚBLICA
// ==============================

/**
 * @swagger
 * /contact/messages:
 *   post:
 *     summary: Enviar mensaje de contacto
 *     description: >
 *       Recibe el formulario público "Mándanos un mensaje".  
 *       Esta ruta es pública y **no requiere autenticación**.
 *     tags:
 *       - Contact
 *     security: []   # no requiere Bearer token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ContactMessageCreateInput'
 *     responses:
 *       201:
 *         description: Mensaje recibido correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ContactMessage'
 *       400:
 *         description: Datos de entrada inválidos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error interno del servidor.
 */
router.post(
  '/messages',
  validate({ body: createContactMessageSchema }),  
  contactController.createMessage
);

// ==============================
// RUTAS PRIVADAS (SUPERADMIN)
// ==============================

/**
 * @swagger
 * /contact/messages:
 *   get:
 *     summary: Listar mensajes de contacto
 *     description: >
 *       Lista todos los mensajes enviados desde el formulario público.  
 *       Solo accesible para el rol **SUPERADMIN**.
 *     tags:
 *       - Contact
 *     responses:
 *       200:
 *         description: Lista de mensajes obtenida correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ContactMessage'
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (solo Superadmin).
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/messages',
  authJWT,
  requireRole([ROLES.SUPERADMIN]),
  contactController.getMessages
);

/**
 * @swagger
 * /contact/messages/{id}:
 *   get:
 *     summary: Obtener detalle de un mensaje de contacto
 *     description: >
 *       Devuelve el detalle de un mensaje específico enviado desde el formulario público.  
 *       Solo accesible para el rol **SUPERADMIN**.
 *     tags:
 *       - Contact
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del mensaje de contacto.
 *     responses:
 *       200:
 *         description: Mensaje encontrado.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ContactMessage'
 *       401:
 *         description: No autenticado.
 *       403:
 *         description: No autorizado (solo Superadmin).
 *       404:
 *         description: Mensaje no encontrado.
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
  '/messages/:id',
  authJWT,
  requireRole([ROLES.SUPERADMIN]),
  validate({ params: contactIdParamsSchema }),
  contactController.getMessageById
);

module.exports = router;