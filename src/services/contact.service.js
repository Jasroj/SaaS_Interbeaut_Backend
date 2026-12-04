// src/services/contact.service.js
const contactModel = require('../models/contact.model');

/**
 * Crea un mensaje de contacto.
 * @param {Object} payload
 */
async function createMessage(payload) {
  const message = await contactModel.insertMessage(payload);

  return {
    ok: true,
    status: 201,
    message: 'Mensaje de contacto registrado correctamente.',
    data: message,
  };
}

/**
 * Obtiene todos los mensajes de contacto.
 */
async function getMessages() {
  const messages = await contactModel.findAllMessages();

  return {
    ok: true,
    status: 200,
    message: 'Mensajes de contacto obtenidos correctamente.',
    data: messages,
  };
}

/**
 * Obtiene un mensaje específico por su id.
 */
async function getMessageById(id) {
  const message = await contactModel.findMessageById(id);

  if (!message) {
    return {
      ok: false,
      status: 404,
      message: 'Mensaje de contacto no encontrado.',
      data: null,
    };
  }

  return {
    ok: true,
    status: 200,
    message: 'Mensaje de contacto obtenido correctamente.',
    data: message,
  };
}

module.exports = {
  createMessage,
  getMessages,
  getMessageById,
};