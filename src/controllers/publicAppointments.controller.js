// src/controllers/publicAppointments.controller.js
const publicAppointmentsService = require('../services/publicAppointments.service');
const { success, error } = require('../utils/response');

async function getPublicAvailability(req, res) {
  try {
    const { business_id, service_id, date, professional_id } = req.query;

    const data = await publicAppointmentsService.getPublicAvailability({
      businessId: business_id,
      serviceId: service_id,
      date,
      professionalId: professional_id || null,
    });

    return success(res, {
      status: 200,
      message: 'Disponibilidad pública',
      data,
    });
  } catch (e) {
    return error(res, e);
  }
}

async function createPublicAppointment(req, res) {
  try {
    const {
      business_id,
      service_id,
      professional_id,
      date,
      time,
      client,
      notes,
    } = req.body;

    const data = await publicAppointmentsService.createPublicAppointment({
      businessId: business_id,
      serviceId: service_id,
      professionalId: professional_id,
      date,
      time,
      client,
      notes,
    });

    return success(res, {
      status: 201,
      message: 'Cita creada públicamente',
      data,
    });
  } catch (e) {
    return error(res, e);
  }
}

module.exports = {
  getPublicAvailability,
  createPublicAppointment,
};