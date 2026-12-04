// src/controllers/business.controller.js
const businessService = require('../services/business.service');
const { success, error } = require('../utils/response');

async function getMyBusiness(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await businessService.getCurrentBusiness(businessId);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Negocio obtenido correctamente.',
      data: result.business,
    });
  } catch (e) {
    next(e);
  }
}

async function getPublicBusinessBySubdomain(req, res, next) {
  try {
    const result = await businessService.getPublicBusinessBySubdomain(req.params.subdomain);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Negocio obtenido correctamente por subdomain.',
      data: result.business,
    });
  } catch (e) {
    next(e);
  }
}

async function updateMyBusiness(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await businessService.updateCurrentBusiness(
      businessId,
      req.body
    );

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Negocio actualizado correctamente.',
      data: result.business,
    });
  } catch (e) {
    next(e);
  }
}

async function getMyBusinessContent(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await businessService.getCurrentBusinessContent(businessId);

    return success(res, {
      message: 'Contenido institucional obtenido correctamente.',
      data: result.content,
    });
  } catch (e) {
    next(e);
  }
}

async function updateMyBusinessContent(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await businessService.updateCurrentBusinessContent(
      businessId,
      req.body
    );

    return success(res, {
      message: 'Contenido institucional actualizado correctamente.',
      data: result.content,
    });
  } catch (e) {
    next(e);
  }
}

async function getPublicBusinessContentBySubdomain(req, res, next) {
  try {
    const result = await businessService.getPublicBusinessContentBySubdomain(
      req.params.subdomain
    );

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Contenido público del negocio obtenido correctamente.',
      data: result.content,
    });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  getMyBusiness,
  getPublicBusinessBySubdomain,
  updateMyBusiness,
  getMyBusinessContent,
  updateMyBusinessContent,
  getPublicBusinessContentBySubdomain,
};