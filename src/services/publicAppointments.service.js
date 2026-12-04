// src/services/publicAppointments.service.js
const appointmentsService = require('./appointments.service');
const clientsService = require('./clients.service');

async function getPublicAvailability({ businessId, serviceId, date, professionalId }) {
  // Reutilizamos la lógica de disponibilidad interna
  return appointmentsService.getAvailability({
    businessId,
    serviceId,
    date,
    professionalId: professionalId || null,
  });
}

async function createPublicAppointment({
  businessId,
  serviceId,
  professionalId,
  date,
  time,
  client,
  notes,
}) {
  // 1) Buscar o crear cliente con la MISMA lógica que usas en appointments internos
  const dbClient = await clientsService.ensureClientForBooking({
    business_id: businessId,
    ...client,
  });

  // 2) Crear cita usando appointmentsService (rol CLIENT)
  // ✅ ahora mandamos date/time y client (no start_at, no client_id)
  const appointment = await appointmentsService.create({
    businessId,
    role: 'CLIENT',
    payload: {
      service_id: serviceId,
      professional_id: professionalId,
      date,
      time,
      notes: notes ?? null,
      client: {
        full_name: dbClient.full_name,
        national_id: dbClient.national_id,
        phone: dbClient.phone,
        email: dbClient.email,
        address: dbClient.address,
      },
    },
  });

  return {
    client: dbClient,
    appointment,
  };
}

module.exports = {
  getPublicAvailability,
  createPublicAppointment,
};