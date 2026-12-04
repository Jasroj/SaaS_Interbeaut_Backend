// src/controllers/sales.controller.js
const salesService = require('../services/sales.service');
const { success, error } = require('../utils/response');

async function create(req, res) {
  const businessId = req.businessId;
  const user = req.user;
  try {
    const data = await salesService.create({
      businessId,
      createdByUserId: user?.id || null,
      payload: req.body,
    });
    return success(res, { status: 201, message: 'Compra exitosa', data });
  } catch (e) {
    return error(res, e);
  }
}

async function payFromAppointment(req, res) {
  const businessId = req.businessId;
  const user = req.user;
  try {
    const data = await salesService.payFromAppointment({
      businessId,
      createdByUserId: user?.id || null,
      appointmentId: req.params.appointmentId,
    });
    return success(res, { status: 201, message: 'Pago registrado', data });
  } catch (e) {
    return error(res, e);
  }
}

async function list(req, res) {
  const businessId = req.businessId;

  try {
    const { date_from, date_to } = req.query;

    const data = await salesService.list({
      businessId,
      dateFrom: date_from || null,
      dateTo: date_to || null,
    });

    return success(res, {
      status: 200,
      message: 'Ventas',
      data,
    });
  } catch (e) {
    return error(res, e);
  }
}

async function getById(req, res) {
  const businessId = req.businessId;
  try {
    const data = await salesService.getById({ businessId, id: req.params.id });
    return success(res, { status: 200, message: 'Detalle de venta', data });
  } catch (e) {
    return error(res, e);
  }
}

module.exports = { create, payFromAppointment, list, getById };
