const salesModel = require('../models/sales.model');
const appointmentsModel = require('../models/appointments.model');

function mapPgError(err) {
  if (err?.code === 'STOCK') {
    return { status: 400, message: 'Stock insuficiente para uno de los productos.' };
  }
  if (err?.code === '23503') return { status: 400, message: 'Referencia inválida (FK).' };
  if (err?.code === '22P02') return { status: 400, message: 'Formato inválido en algún campo.' };
  return { status: 500, message: 'Error interno', errors: err?.detail || null };
}

async function create({ businessId, createdByUserId, payload }) {
  try {
    if (payload.appointment_id) {
      const existingPaidSale = await salesModel.findPaidSaleByAppointmentId({
        businessId,
        appointmentId: payload.appointment_id,
      });

      if (existingPaidSale) {
        throw { status: 409, message: 'La cita asociada ya fue cobrada.' };
      }
    }

    const sale = await salesModel.createSaleWithItems({
      businessId,
      createdByUserId,
      appointmentId: payload.appointment_id || null,
      items: payload.items,
    });

    if (payload.appointment_id) {
      const appt = await appointmentsModel.getById({
        businessId,
        id: payload.appointment_id,
      });

      if (appt && !['CANCELLED', 'NO_SHOW'].includes(appt.status)) {
        await appointmentsModel.update({
          businessId,
          id: payload.appointment_id,
          status: 'COMPLETED',
          notes: appt.notes || null,
        });
      }
    }

    return sale;
  } catch (err) {
    if (err?.status && err?.message) throw err;
    throw { ok: false, ...mapPgError(err) };
  }
}

async function payFromAppointment({ businessId, createdByUserId, appointmentId }) {
  const appt = await appointmentsModel.getById({ businessId, id: appointmentId });
  if (!appt) throw { status: 404, message: 'Cita no encontrada' };

  if (['CANCELLED', 'NO_SHOW'].includes(appt.status)) {
    throw { status: 409, message: 'No se puede cobrar una cita cancelada o no asistida.' };
  }

  const existingPaidSale = await salesModel.findPaidSaleByAppointmentId({
    businessId,
    appointmentId,
  });

  if (existingPaidSale) {
    throw { status: 409, message: 'Esta cita ya fue cobrada.' };
  }

  try {
    const sale = await salesModel.createSaleWithItems({
      businessId,
      createdByUserId,
      appointmentId,
      items: [
        {
          item_type: 'SERVICE',
          service_id: appt.service_id,
          quantity: 1,
        },
      ],
    });

    await appointmentsModel.update({
      businessId,
      id: appointmentId,
      status: 'COMPLETED',
      notes: appt.notes || null,
    });

    return sale;
  } catch (err) {
    if (err?.status && err?.message) throw err;
    throw { ok: false, ...mapPgError(err) };
  }
}

async function list({ businessId, dateFrom, dateTo }) {
  return salesModel.list({ businessId, dateFrom, dateTo });
}

async function getById({ businessId, id }) {
  const data = await salesModel.getById({ businessId, id });
  if (!data) throw { status: 404, message: 'Venta no encontrada' };
  return data;
}

module.exports = { create, payFromAppointment, list, getById };