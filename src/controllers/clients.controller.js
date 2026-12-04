// src/controllers/clients.controller.js
const clientsService = require('../services/clients.service');

async function createClient(req, res, next) {
  try {
    const result = await clientsService.createClient(req.body.business_id, req.body);

    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }

    return res.status(201).json({
      message: 'Cliente creado correctamente.',
      data: result.client,
    });
  } catch (e) {
    next(e);
  }
}

async function getClientById(req, res, next) {
  try {
    const result = await clientsService.getClientById(req.query.business_id, req.params.id);

    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }

    return res.status(200).json({
      message: 'Cliente obtenido correctamente.',
      data: result.client,
    });
  } catch (e) {
    next(e);
  }
}

async function getClientsByBusiness(req, res, next) {
  try {
    const result = await clientsService.getClientsByBusiness(req.query.business_id);

    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }

    return res.status(200).json({
      message: 'Clientes obtenidos correctamente.',
      data: result.clients,
    });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  createClient,
  getClientById,
  getClientsByBusiness,
};
