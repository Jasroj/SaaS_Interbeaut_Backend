// src/services/appointments.service.js
const appointmentsModel = require('../models/appointments.model');
const servicesModel = require('../models/services.model');
const businessModel = require('../models/business.model');
const clientsService = require('./clients.service');
const { toUtcRangeForLocalDay, buildTimeSlots } = require('../utils/date');

function mapPgError(err) {
  // exclusion constraint (traslape) => 23P01
  if (err?.code === '23P01') {
    return { status: 409, message: 'Ese horario ya está ocupado para ese profesional.' };
  }
  if (err?.code === '23503') return { status: 400, message: 'Referencia inválida (FK).' };
  if (err?.code === '22P02') return { status: 400, message: 'Formato inválido en algún campo.' };
  return { status: 500, message: 'Error interno', errors: err?.detail || null };
}

function timeToMinutes(timeStr) {
  if (!timeStr) return null;
  const parts = String(timeStr).split(':');
  const h = Number(parts[0]) || 0;
  const m = Number(parts[1]) || 0;
  return h * 60 + m;
}

function normalizeDateTimeInput(date, time) {
  // date: YYYY-MM-DD, time: HH:MM
  // Forzamos timezone CR para que no dependa del timezone del server
  return `${date}T${time}:00-06:00`;
}

function getCostaRicaNow() {
  const now = new Date();

  const crNow = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Costa_Rica",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);

  return new Date(crNow.replace(" ", "T") + "-06:00");
}

function isSameLocalDate(dateStr, refDate) {
  const [year, month, day] = dateStr.split("-").map(Number);

  return (
    refDate.getFullYear() === year &&
    refDate.getMonth() + 1 === month &&
    refDate.getDate() === day
  );
}

async function getAvailability({ businessId, serviceId, date, professionalId }) {
  // 0) Validar servicio y sacar duración
  const service = await servicesModel.getServiceById(businessId, serviceId);
  if (!service) {
    throw { status: 400, message: 'Servicio no encontrado para este negocio.' };
  }
  const durationMinutes = service.duration_minutes;

  // 1) Profesionales compatibles
  const professionals = await appointmentsModel.findCompatibleProfessionals({
    businessId,
    serviceId,
  });

  const targetProfessionals = professionalId
    ? professionals.filter((p) => p.id === professionalId)
    : professionals;

  // 2) Leer horario del negocio
  const business = await businessModel.getBusinessById(businessId);

  // Si no hay negocio o no tiene horario configurado → sin disponibilidad
  if (!business || !business.opening_time || !business.closing_time) {
    return {
      professionals: targetProfessionals,
      availability: [],
      meta: {
        hasSchedule: false,
        reason: 'BUSINESS_SCHEDULE_NOT_CONFIGURED',
      },
    };
  }

  const openingMinutes = timeToMinutes(business.opening_time);
  const closingMinutes = timeToMinutes(business.closing_time);

  // Si el horario está mal (inicio >= fin) → lo tratamos como no configurado / inválido
  if (
    openingMinutes === null ||
    closingMinutes === null ||
    openingMinutes >= closingMinutes
  ) {
    return {
      professionals: targetProfessionals,
      availability: [],
      meta: {
        hasSchedule: false,
        reason: 'BUSINESS_SCHEDULE_INVALID',
      },
    };
  }

  // 3) Construir slots base del día según horario del negocio
  const slots = buildTimeSlots({
    date, // YYYY-MM-DD
    openingTime: business.opening_time,   // "09:00" o "09:00:00"
    closingTime: business.closing_time,   // "18:00" o "18:00:00"
    stepMinutes: 30,
  });

  // 4) Rango del día en UTC para consultar citas/bloqueos
  const ranges = toUtcRangeForLocalDay(date);

  const availability = [];

  for (const pro of targetProfessionals) {
    const busy = await appointmentsModel.findBusyRangesForProfessional({
      businessId,
      professionalId: pro.id,
      startAt: ranges.startAt,
      endAt: ranges.endAt,
    });

    const blocks = await appointmentsModel.findUnavailabilityForProfessional({
      businessId,
      professionalId: pro.id,
      startAt: ranges.startAt,
      endAt: ranges.endAt,
    });

    const crNow = getCostaRicaNow();
    const selectedDateIsToday = isSameLocalDate(date, crNow);

    const enriched = slots.map((s) => {
      const slotStart = s.startAt;
      const slotEndForService = new Date(
        slotStart.getTime() + durationMinutes * 60 * 1000
      );

      const isPast = selectedDateIsToday && slotStart < crNow;

      if (slotEndForService > ranges.endAt) {
        return {
          ...s,
          available: false,
          reason: 'OUT_OF_DAY_RANGE',
        };
      }

      if (isPast) {
        return {
          ...s,
          available: false,
          reason: 'PAST',
        };
      }

      const overlapsBusy = busy.some(
        (b) => slotStart < b.end_at && slotEndForService > b.start_at
      );

      const overlapsBlocked = blocks.some(
        (b) => slotStart < b.end_at && slotEndForService > b.start_at
      );

      return {
        ...s,
        available: !(overlapsBusy || overlapsBlocked),
        reason: overlapsBlocked ? 'BLOCKED' : overlapsBusy ? 'BUSY' : null,
      };
    });

    availability.push({
      professional: pro,
      slots: enriched,
    });
  }

  return {
    professionals: targetProfessionals,
    availability,
    meta: {
      hasSchedule: true,
      reason: null,
    },
  };
}

async function listByDay({ businessId, date, professionalId }) {
  const { startAt, endAt } = toUtcRangeForLocalDay(date);
  return appointmentsModel.listByRange({ businessId, startAt, endAt, professionalId });
}

async function getById({ businessId, id }) {
  const row = await appointmentsModel.getById({ businessId, id });
  if (!row) throw { status: 404, message: 'Cita no encontrada' };
  return row;
}

async function create({ businessId, role, payload }) {
  try {
    const createdByRole =
      role === 'RECEPTIONIST'
        ? 'RECEPTIONIST'
        : role === 'ADMIN'
          ? 'ADMIN'
          : 'CLIENT';

    // 1) Servicio (duración)
    const service = await servicesModel.getServiceById(businessId, payload.service_id);
    if (!service) throw { status: 404, message: 'Servicio no encontrado.' };
    if (!service.duration_minutes || service.duration_minutes <= 0) {
      throw { status: 400, message: 'El servicio no tiene duración válida configurada.' };
    }

    // 2) start_at desde date + time (estándar)
    const startAtIso = normalizeDateTimeInput(payload.date, payload.time);

    const startDate = new Date(startAtIso);
    if (Number.isNaN(startDate.getTime())) {
      throw { status: 400, message: 'date/time tiene un formato inválido.' };
    }

    const crNow = getCostaRicaNow();

    if (startDate < crNow) {
      throw { status: 400, message: 'No se pueden registrar citas en una fecha u hora pasada.' };
    }

    // 3) end_at
    const endDate = new Date(startDate.getTime() + service.duration_minutes * 60 * 1000);

    // 4) Crear o encontrar cliente por email/national_id (del mismo negocio)
    // payload.client viene validado por Zod
    const client = await clientsService.ensureClientForBooking({
      business_id: businessId,
      ...payload.client,
    });

    // 5) Crear cita usando el ID real del cliente
    return await appointmentsModel.create({
      businessId,
      client_id: client.id,
      service_id: payload.service_id,
      professional_id: payload.professional_id,
      start_at: startDate,
      end_at: endDate,
      notes: payload.notes,
      createdByRole,
    });
  } catch (err) {
    // si viene un error “controlado” desde ensureClientForBooking
    if (err?.status && err?.message) throw err;

    const mapped = mapPgError(err);
    throw { ok: false, ...mapped };
  }
}


async function update({ businessId, id, payload }) {
  const exists = await appointmentsModel.getById({ businessId, id });
  if (!exists) throw { status: 404, message: 'Cita no encontrada' };

  try {
    return await appointmentsModel.update({ businessId, id, ...payload });
  } catch (err) {
    const mapped = mapPgError(err);
    throw { ok: false, ...mapped };
  }
}

async function remove({ businessId, id }) {
  const exists = await appointmentsModel.getById({ businessId, id });
  if (!exists) throw { status: 404, message: 'Cita no encontrada' };
  await appointmentsModel.remove({ businessId, id });
}

module.exports = {
  getAvailability,
  listByDay,
  getById,
  create,
  update,
  remove,
};