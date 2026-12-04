const staffModel = require('../models/staff.model');
const usersModel = require('../models/users.model');
const businessModel = require('../models/business.model');

function extractHHMMFromDate(dateValue) {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${hours}:${minutes}`;
}

function normalizeHHMM(timeValue) {
  if (!timeValue) return null;
  return String(timeValue).slice(0, 5);
}

async function listStaff(businessId) {
  const staff = await staffModel.listStaff(businessId);
  return { ok: true, staff };
}

async function createStaff(businessId, data) {
  const { position, user_id } = data;

  if (position === 'RECEPTION') {
    if (!user_id) {
      return {
        ok: false,
        status: 400,
        message: 'Para RECEPTION es obligatorio user_id.',
      };
    }

    const user = await usersModel.findReceptionistUser(businessId, user_id);
    if (!user) {
      return {
        ok: false,
        status: 400,
        message:
          'El user_id no corresponde a un usuario RECEPTIONIST activo del negocio.',
      };
    }
    if (!user.is_active) {
      return {
        ok: false,
        status: 400,
        message: 'El usuario asociado está inactivo.',
      };
    }
  } else if (position === 'PROFESSIONAL' && user_id) {
    return {
      ok: false,
      status: 400,
      message: 'PROFESSIONAL no debe tener user_id.',
    };
  }

  const staff = await staffModel.createStaff(businessId, data);
  return { ok: true, staff };
}

async function updateStaff(businessId, staffId, data) {
  const existing = await staffModel.getStaffById(businessId, staffId);
  if (!existing) {
    return { ok: false, status: 404, message: 'Miembro de staff no encontrado.' };
  }

  const newPosition = data.position || existing.position;
  const newUserId =
    data.user_id !== undefined ? data.user_id : existing.user_id;

  if (newPosition === 'RECEPTION') {
    if (!newUserId) {
      return {
        ok: false,
        status: 400,
        message: 'Para RECEPTION es obligatorio user_id.',
      };
    }

    const user = await usersModel.findReceptionistUser(businessId, newUserId);
    if (!user || !user.is_active) {
      return {
        ok: false,
        status: 400,
        message:
          'El user_id no corresponde a un usuario RECEPTIONIST activo del negocio.',
      };
    }
  } else if (newPosition === 'PROFESSIONAL' && newUserId) {
    return {
      ok: false,
      status: 400,
      message: 'PROFESSIONAL no debe tener user_id.',
    };
  }

  const updated = await staffModel.updateStaff(businessId, staffId, data);
  return { ok: true, staff: updated };
}

async function createUnavailability(businessId, staffId, data) {
  const staff = await staffModel.getStaffById(businessId, staffId);
  if (!staff) {
    return { ok: false, status: 404, message: 'Staff no encontrado.' };
  }
  if (!staff.is_active) {
    return { ok: false, status: 400, message: 'Staff inactivo.' };
  }

  const start = new Date(data.start_at);
  const end = new Date(data.end_at);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return {
      ok: false,
      status: 400,
      message: 'start_at o end_at tienen un formato inválido.',
    };
  }

  if (!(end > start)) {
    return { ok: false, status: 400, message: 'end_at debe ser mayor a start_at.' };
  }

  const business = await businessModel.getBusinessById(businessId);

  if (!business || !business.opening_time || !business.closing_time) {
    return {
      ok: false,
      status: 400,
      message: 'El negocio no tiene horario configurado.',
    };
  }

  const openingTime = normalizeHHMM(business.opening_time);
  const closingTime = normalizeHHMM(business.closing_time);

  if (!openingTime || !closingTime) {
    return {
      ok: false,
      status: 400,
      message: 'El horario del negocio no es válido.',
    };
  }

  const startHHMM = extractHHMMFromDate(start);
  const endHHMM = extractHHMMFromDate(end);

  if (!startHHMM || !endHHMM) {
    return {
      ok: false,
      status: 400,
      message: 'No se pudieron interpretar las horas del bloqueo.',
    };
  }

  if (startHHMM < openingTime || endHHMM > closingTime) {
    return {
      ok: false,
      status: 400,
      message: 'El bloqueo debe estar dentro del horario del negocio.',
    };
  }

  const overlaps = await staffModel.hasUnavailabilityOverlap(
    businessId,
    staffId,
    data.start_at,
    data.end_at
  );

  if (overlaps) {
    return {
      ok: false,
      status: 409,
      message: 'Ya existe un bloqueo que se traslapa con ese rango.',
    };
  }

  const unavailability = await staffModel.createUnavailability(businessId, staffId, data);
  return { ok: true, unavailability };
}

async function listUnavailability(businessId, staffId, query) {
  const staff = await staffModel.getStaffById(businessId, staffId);
  if (!staff) {
    return { ok: false, status: 404, message: 'Staff no encontrado.' };
  }

  const unavailability = await staffModel.listUnavailability(businessId, staffId, query);
  return { ok: true, unavailability };
}


async function listSpecialties(businessId) {
  const specialties = await staffModel.listDistinctSpecialties(businessId);
  return { ok: true, specialties };
}

async function deleteUnavailability(businessId, unavailabilityId) {
  const deleted = await staffModel.deleteUnavailability(businessId, unavailabilityId);
  if (!deleted) {
    return { ok: false, status: 404, message: 'Bloqueo no encontrado.' };
  }
  return { ok: true };
}

async function getFutureAppointmentsSummary(businessId, staffId) {
  const staff = await staffModel.getStaffById(businessId, staffId);

  if (!staff) {
    return { ok: false, status: 404, message: 'Staff no encontrado.' };
  }

  if (staff.position !== 'PROFESSIONAL') {
    return {
      ok: true,
      summary: {
        has_future_appointments: false,
        future_appointments_count: 0,
      },
    };
  }

  const summary = await staffModel.getFutureAppointmentsSummary(businessId, staffId);

  return { ok: true, summary };
}

module.exports = {
  listStaff,
  createStaff,
  updateStaff,
  createUnavailability,
  listUnavailability,
  listSpecialties,
  deleteUnavailability,
  getFutureAppointmentsSummary,
};