// src/services/clients.service.js
const clientsModel = require('../models/clients.model');

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : email;
}

function digitsOnly(value) {
  return typeof value === 'string' ? value.replace(/\D/g, '') : value;
}

function normalizeNationalId(nationalId) {
  if (typeof nationalId !== 'string') return nationalId;
  return digitsOnly(nationalId).trim();
}

function normalizePhone(phone) {
  if (typeof phone !== 'string') return phone;

  const trimmed = phone.trim();
  if (!trimmed) return trimmed;

  if (trimmed.startsWith('+')) {
    const restDigits = digitsOnly(trimmed.slice(1));
    return restDigits ? `+${restDigits}` : trimmed;
  }

  return digitsOnly(trimmed);
}

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : value;
}

function assertNationalId(nationalId) {
  if (!nationalId) return false;
  return nationalId.length >= 6 && nationalId.length <= 20;
}

function assertPhone(phone) {
  if (!phone) return false;
  return phone.length >= 8 && phone.length <= 15;
}

async function createClient(businessId, data) {
  if (!businessId) {
    return { ok: false, status: 400, message: 'business_id es obligatorio.' };
  }

  const email = normalizeEmail(data?.email);
  const nationalId = normalizeNationalId(data?.national_id);
  const phone = normalizePhone(data?.phone);

  const fullName = normalizeText(data?.full_name);
  const address = normalizeText(data?.address);

  if (!fullName || !nationalId || !phone || !email || !address) {
    return {
      ok: false,
      status: 400,
      message: 'Faltan campos obligatorios: full_name, national_id, phone, email, address.',
    };
  }

  if (!assertNationalId(nationalId)) {
    return {
      ok: false,
      status: 400,
      message: 'national_id inválido. Debe contener entre 6 y 20 dígitos (con o sin guiones).',
    };
  }

  if (!assertPhone(phone)) {
    return {
      ok: false,
      status: 400,
      message: 'phone inválido. Debe contener entre 8 y 15 dígitos (con o sin guiones / + / espacios).',
    };
  }

  const existingByEmail = await clientsModel.findClientByBusinessAndEmail(businessId, email);
  if (existingByEmail) {
    return { ok: false, status: 409, message: 'Ya existe un cliente con ese email.' };
  }

  const existingByNationalId = await clientsModel.findClientByBusinessAndNationalId(
    businessId,
    nationalId
  );
  if (existingByNationalId) {
    return { ok: false, status: 409, message: 'Ya existe un cliente con ese national_id.' };
  }

  try {
    const client = await clientsModel.insertClient({
      business_id: businessId,
      full_name: fullName,
      national_id: nationalId,
      phone: phone,
      email,
      address,
    });

    return { ok: true, client };
  } catch (err) {
    if (err?.code === '23505') {
      return { ok: false, status: 409, message: 'Cliente duplicado para este negocio.' };
    }
    throw err;
  }
}

async function ensureClientForBooking(data) {
  const businessId = data?.business_id;
  if (!businessId) throw { status: 400, message: 'business_id es obligatorio.' };

  const email = normalizeEmail(data?.email);
  const nationalId = normalizeNationalId(data?.national_id);
  const phone = normalizePhone(data?.phone);
  const fullName = normalizeText(data?.full_name);
  const address = normalizeText(data?.address);

  if (!email && !nationalId) {
    throw { status: 400, message: 'Debe enviar email o national_id para identificar cliente.' };
  }

  let existingClient = null;

  // Buscar primero por cédula (prioridad)
  if (nationalId) {
    existingClient = await clientsModel.findClientByBusinessAndNationalId(businessId, nationalId);
  }

  // Si no encontró por cédula, buscar por email
  if (!existingClient && email) {
    existingClient = await clientsModel.findClientByBusinessAndEmail(businessId, email);
  }

  if (existingClient) {
    // Verificar que el nuevo email no lo use OTRO cliente
    if (email && email !== existingClient.email) {
      const emailOwner = await clientsModel.findClientByBusinessAndEmail(businessId, email);
      if (emailOwner && emailOwner.id !== existingClient.id) {
        throw { status: 409, message: 'El correo electrónico ya está registrado por otro cliente.' };
      }
    }

    // Verificar que el nuevo teléfono no lo use OTRO cliente
    if (phone && phone !== existingClient.phone) {
      const phoneOwner = await clientsModel.findClientByBusinessAndPhone(businessId, phone);
      if (phoneOwner && phoneOwner.id !== existingClient.id) {
        throw { status: 409, message: 'El teléfono ya está registrado por otro cliente.' };
      }
    }

    // Actualizar datos
    const updated = await clientsModel.updateClient(existingClient.id, {
      full_name: fullName || existingClient.full_name,
      phone: phone || existingClient.phone,
      email: email || existingClient.email,
      address: address || existingClient.address,
    });

    return updated;
  }

  // No existe — crear nuevo
  const created = await createClient(businessId, {
    ...data,
    email,
    national_id: nationalId,
    phone,
  });

  if (!created.ok) {
    throw { status: created.status || 400, message: created.message || 'No se pudo crear cliente.' };
  }

  return created.client;
}

async function findClientById(id) {
  const client = await clientsModel.findClientById(id);
  if (!client) return { ok: false, status: 404, message: 'Cliente no encontrado.' };
  return { ok: true, client };
}

async function getClientById(businessId, id) {
  const found = await findClientById(id);
  if (!found.ok) return found;

  if (businessId && found.client.business_id !== businessId) {
    return { ok: false, status: 404, message: 'Cliente no encontrado.' };
  }

  return found;
}

async function getClientsByBusiness(businessId) {
  if (!businessId) {
    return { ok: false, status: 400, message: 'business_id es obligatorio.' };
  }

  const clients = await clientsModel.getClientsByBusiness(businessId);
  return { ok: true, clients };
}

module.exports = {
  createClient,
  ensureClientForBooking,
  findClientById,
  getClientById,
  getClientsByBusiness,
};