// src/controllers/reviews.controller.js
const reviewsService = require('../services/reviews.service');
const { success, error } = require('../utils/response');

function getBusinessId(req) {
  const businessId =
    req.businessId ||             
    req.tenant?.business_id ||   
    null;

  if (!businessId) {
    throw { status: 400, message: 'Contexto de negocio no disponible.' };
  }

  return businessId;
}

async function list(req, res) {
  try {
    const businessId = getBusinessId(req);
    const { is_visible, limit, offset } = req.query;

    const data = await reviewsService.list({
      businessId,
      isVisible: is_visible,
      limit: limit ?? 50,
      offset: offset ?? 0,
    });

    return success(res, { status: 200, message: 'Reseñas obtenidas.', data });
  } catch (e) {
    return error(res, e);
  }
}

async function listPublic(req, res) {
  try {
    const { limit, offset } = req.query;

    const data = await reviewsService.listPublic({
      subdomain: req.params.subdomain,
      limit: limit ?? 50,
      offset: offset ?? 0,
    });

    return success(res, {
      status: 200,
      message: 'Reseñas públicas obtenidas.',
      data,
    });
  } catch (e) {
    return error(res, e);
  }
}

async function getById(req, res) {
  try {
    const businessId = getBusinessId(req);
    const data = await reviewsService.getById({ businessId, id: req.params.id });

    return success(res, { status: 200, message: 'Detalle de reseña.', data });
  } catch (e) {
    return error(res, e);
  }
}

async function create(req, res) {
  try {
    const businessId = getBusinessId(req);
    const data = await reviewsService.create({
      businessId,
      payload: req.body,
    });

    return success(res, { status: 201, message: 'Reseña creada.', data });
  } catch (e) {
    return error(res, e);
  }
}

async function createPublic(req, res) {
  try {
    const data = await reviewsService.createPublic({
      subdomain: req.params.subdomain,
      payload: req.body,
    });

    return success(res, {
      status: 201,
      message: 'Reseña pública creada.',
      data,
    });
  } catch (e) {
    return error(res, e);
  }
}

async function update(req, res) {
  try {
    const businessId = getBusinessId(req);
    const data = await reviewsService.update({
      businessId,
      id: req.params.id,
      payload: req.body,
    });    

    return success(res, { status: 200, message: 'Reseña actualizada.', data });
  } catch (e) {
    return error(res, e);
  }
}

async function changeVisibility(req, res) {
  try {
    const businessId = getBusinessId(req);
    const data = await reviewsService.changeVisibility({
      businessId,
      id: req.params.id,
      isVisible: req.body.is_visible,
    });    

    return success(res, { status: 200, message: 'Visibilidad actualizada.', data });
  } catch (e) {
    return error(res, e);
  }
}

async function remove(req, res) {
  try {
    const businessId = getBusinessId(req);
    await reviewsService.remove({ businessId, id: req.params.id });

    return success(res, { status: 200, message: 'Reseña eliminada.', data: null });
  } catch (e) {
    return error(res, e);
  }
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
