// src/controllers/services.controller.js
const servicesService = require('../services/services.service');
const { success, error } = require('../utils/response');

async function listCategories(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await servicesService.listCategories(businessId);
    return success(res, {
      message: 'Categorías obtenidas correctamente.',
      data: result.categories,
    });
  } catch (e) {
    next(e);
  }
}

async function createCategory(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await servicesService.createCategory(businessId, req.body);
    return success(res, {
      status: 201,
      message: 'Categoría creada correctamente.',
      data: result.category,
    });
  } catch (e) {
    next(e);
  }
}

async function updateCategory(req, res, next) {
  try {
    const businessId = req.businessId;
    const categoryId = req.params.id;

    const result = await servicesService.updateCategory(
      businessId,
      categoryId,
      req.body
    );

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Categoría actualizada correctamente.',
      data: result.category,
    });
  } catch (e) {
    next(e);
  }
}

async function listServices(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await servicesService.listServices(businessId, req.query);
    return success(res, {
      message: 'Servicios obtenidos correctamente.',
      data: result.services,
    });
  } catch (e) {
    next(e);
  }
}

async function createService(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await servicesService.createService(businessId, req.body);

    if (!result.ok) {
      return error(res, {
        status: result.status,
        message: result.message,
      });
    }

    return success(res, {
      status: 201,
      message: 'Servicio creado correctamente.',
      data: result.service,
    });
  } catch (e) {
    next(e);
  }
}

async function updateService(req, res, next) {
  try {
    const businessId = req.businessId;
    const serviceId = req.params.id;

    const result = await servicesService.updateService(
      businessId,
      serviceId,
      req.body
    );

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Servicio actualizado correctamente.',
      data: result.service,
    });
  } catch (e) {
    next(e);
  }
}

async function listPublicCategories(req, res, next) {
  try {
    const result = await servicesService.listPublicCategories(req.params.subdomain);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Categorías públicas obtenidas correctamente.',
      data: result.categories,
    });
  } catch (e) {
    next(e);
  }
}

async function listPublicServices(req, res, next) {
  try {
    const result = await servicesService.listPublicServices(
      req.params.subdomain,
      req.query
    );

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Servicios públicos obtenidos correctamente.',
      data: result.services,
    });
  } catch (e) {
    next(e);
  }
}

async function getPublicServiceById(req, res, next) {
  try {
    const result = await servicesService.getPublicServiceById(
      req.params.subdomain,
      req.params.id
    );

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Detalle público del servicio obtenido correctamente.',
      data: result.service,
    });
  } catch (e) {
    next(e);
  }
}

async function listPublicTopServices(req, res, next) {
  try {
    const result = await servicesService.listPublicTopServices(req.params.subdomain);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Servicios públicos más solicitados obtenidos correctamente.',
      data: result.services,
    });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  listServices,
  createService,
  updateService,
  listPublicCategories,
  listPublicServices,
  getPublicServiceById,
  listPublicTopServices
};
