const reviewsModel = require('../models/reviews.model');
const businessModel = require('../models/business.model');

function mapPgError(err) {
  if (err?.code === '23503') return { status: 400, message: 'Referencia invalida (FK).' };
  if (err?.code === '22P02') return { status: 400, message: 'Formato invalido en algun campo.' };
  return { status: 500, message: 'Error interno', errors: err?.detail || null };
}

async function list({ businessId, isVisible, limit = 50, offset = 0 }) {
  return reviewsModel.listByBusiness({ businessId, isVisible, limit, offset });
}

async function listPublic({ subdomain, limit = 50, offset = 0 }) {
  const business = await businessModel.findPublicBusinessBySubdomain(subdomain);

  if (!business) {
    throw { status: 404, message: 'Negocio no encontrado.' };
  }

  if (business.status !== 'ACTIVE') {
    throw { status: 403, message: 'Negocio inactivo.' };
  }

  return reviewsModel.listByBusiness({
    businessId: business.id,
    isVisible: true,
    limit,
    offset,
  });
}

async function getById({ businessId, id }) {
  const data = await reviewsModel.getById({ businessId, id });
  if (!data) throw { status: 404, message: 'Resena no encontrada' };
  return data;
}

async function create({ businessId, payload }) {
  try {
    return await reviewsModel.create({
      businessId,
      client_name: payload.client_name ?? null,
      comment: payload.comment,
      rating: payload.rating,
      is_visible: payload.is_visible ?? true,
    });
  } catch (err) {
    throw { ok: false, ...mapPgError(err) };
  }
}

async function createPublic({ subdomain, payload }) {
  const business = await businessModel.findPublicBusinessBySubdomain(subdomain);

  if (!business) {
    throw { status: 404, message: 'Negocio no encontrado.' };
  }

  if (business.status !== 'ACTIVE') {
    throw { status: 403, message: 'Negocio inactivo.' };
  }

  try {
    return await reviewsModel.create({
      businessId: business.id,
      client_name: payload.client_name ?? null,
      comment: payload.comment,
      rating: payload.rating,
      is_visible: true,
    });
  } catch (err) {
    throw { ok: false, ...mapPgError(err) };
  }
}

async function update({ businessId, id, payload }) {
  try {
    const data = await reviewsModel.update({
      businessId,
      id,
      client_name: payload.client_name,
      comment: payload.comment,
      rating: payload.rating,
      is_visible: payload.is_visible,
    });

    if (!data) throw { status: 404, message: 'Resena no encontrada' };
    return data;
  } catch (err) {
    if (err?.status) throw err;
    throw { ok: false, ...mapPgError(err) };
  }
}

async function changeVisibility({ businessId, id, isVisible }) {
  try {
    const data = await reviewsModel.updateVisibility({
      businessId,
      id,
      is_visible: isVisible,
    });

    if (!data) throw { status: 404, message: 'Resena no encontrada' };
    return data;
  } catch (err) {
    if (err?.status) throw err;
    throw { ok: false, ...mapPgError(err) };
  }
}

async function remove({ businessId, id }) {
  const deleted = await reviewsModel.remove({ businessId, id });
  if (!deleted) throw { status: 404, message: 'Resena no encontrada' };
}

module.exports = {
  list,
  listPublic,
  getById,
  create,
  createPublic,
  update,
  changeVisibility,
  remove,
};