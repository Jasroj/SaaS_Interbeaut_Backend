// src/controllers/contact.controller.js
const contactService = require('../services/contact.service');

/**
 * POST /contact/messages
 * Endpoint público para que un negocio interesado envíe el formulario.
 */
async function createMessage(req, res, next) {
  try {
    const payload = req.body;
    const result = await contactService.createMessage(payload);

    return res.status(result.status).json(result);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /contact/messages
 * Solo para SUPERADMIN: lista todos los mensajes.
 */
async function getMessages(req, res, next) {
  try {
    const result = await contactService.getMessages();
    return res.status(result.status).json(result);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /contact/messages/:id
 * Solo para SUPERADMIN: ver detalle de un mensaje.
 */
async function getMessageById(req, res, next) {
  try {
    const { id } = req.params;
    const result = await contactService.getMessageById(id);
    return res.status(result.status).json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createMessage,
  getMessages,
  getMessageById,
};