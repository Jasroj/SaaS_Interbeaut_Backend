// src/utils/date.js

function now() {
  return new Date();
}

function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function startOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

function formatISO(date = new Date()) {
  return new Date(date).toISOString();
}

/**
 * Convierte una fecha local YYYY-MM-DD en un rango [inicio, fin]
 * como objetos Date (interpretados como hora local por Node).
 */
function toUtcRangeForLocalDay(dateStr) {
  // dateStr: 'YYYY-MM-DD'
  const start = new Date(`${dateStr}T00:00:00`);
  const end = new Date(`${dateStr}T23:59:59.999`);
  return { startAt: start, endAt: end };
}

/**
 * Helper para interpretar hour strings tipo 'HH:MM' o 'HH:MM:SS'
 * y devolver un Date en esa fecha con esa hora.
 */
function makeDateWithTime(dateStr, timeStr) {
  const [hStr, mStr, sStr] = String(timeStr).split(':');
  const h = Number(hStr) || 0;
  const m = Number(mStr) || 0;
  const s = Number(sStr) || 0;

  const d = new Date(`${dateStr}T00:00:00`);
  d.setHours(h, m, s, 0);
  return d;
}

/**
 * Genera slots de tiempo entre openingTime y closingTime.
 * openingTime / closingTime pueden venir como 'HH:MM' o 'HH:MM:SS'
 *
 * Devuelve array de:
 *  {
 *    startAt: Date,
 *    endAt: Date,
 *    label: 'HH:MM'
 *  }
 */
function buildTimeSlots({ date, openingTime, closingTime, stepMinutes }) {
  const start = makeDateWithTime(date, openingTime);
  const end = makeDateWithTime(date, closingTime);

  const slots = [];
  let cursor = new Date(start);

  while (cursor < end) {
    const slotStart = new Date(cursor);
    const slotEnd = new Date(cursor.getTime() + stepMinutes * 60000);

    // si el siguiente slot se pasa del closing_time, rompemos
    if (slotEnd > end) break;

    slots.push({
      startAt: slotStart,
      endAt: slotEnd,
      label: slotStart.toTimeString().slice(0, 5), // 'HH:MM'
    });

    cursor = slotEnd;
  }

  return slots;
}

module.exports = {
  now,
  startOfDay,
  endOfDay,
  startOfMonth,
  endOfMonth,
  formatISO,
  toUtcRangeForLocalDay,
  buildTimeSlots,
};