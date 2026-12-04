// src/controllers/appointments.controller.js
const appointmentsService = require('../services/appointments.service');
const { success, error } = require('../utils/response');

async function getAvailability(req, res) {
  const businessId = req.businessId;  // viene del tenant.middleware
  try {
    const data = await appointmentsService.getAvailability({
      businessId,
      serviceId: req.query.service_id,
      date: req.query.date, // YYYY-MM-DD
      professionalId: req.query.professional_id || null,
    });
    return success(res, { status: 200, message: 'Disponibilidad', data });
  } catch (e) {
    return error(res, e);
  }
}

async function listByDay(req, res) {
  const businessId = req.businessId;
  try {
    const data = await appointmentsService.listByDay({
      businessId,
      date: req.query.date,
      professionalId: req.query.professional_id || null,
    });
    return success(res, { status: 200, message: 'Citas del día', data });
  } catch (e) {
    return error(res, e);
  }
}

async function getById(req, res) {
  const businessId = req.businessId;
  try {
    const data = await appointmentsService.getById({ businessId, id: req.params.id });
    return success(res, { status: 200, message: 'Detalle de cita', data });
  } catch (e) {
    return error(res, e);
  }
}

async function create(req, res) {
  const businessId = req.businessId;
  const user = req.user; // authJWT
  try {
    const data = await appointmentsService.create({
      businessId,
      createdByUserId: user?.id || null,
      role: user?.role,
      payload: req.body,
    });
    return success(res, { status: 201, message: 'Cita creada', data });
  } catch (e) {
    return error(res, e);
  }
}

async function update(req, res) {
  const businessId = req.businessId;
  try {
    const data = await appointmentsService.update({
      businessId,
      id: req.params.id,
      payload: req.body,
    });
    return success(res, { status: 200, message: 'Cita actualizada', data });
  } catch (e) {
    return error(res, e);
  }
}

async function remove(req, res) {
  const businessId = req.businessId;
  try {
    await appointmentsService.remove({ businessId, id: req.params.id });
    return success(res, { status: 200, message: 'Cita eliminada', data: null });
  } catch (e) {
    return error(res, e);
  }
}

module.exports = {
  getAvailability,
  listByDay,
  getById,
  create,
  update,
  remove,
};
