// src/controllers/products.controller.js
const productsService = require('../services/products.service');
const { success, error } = require('../utils/response');

async function list(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await productsService.listProducts(businessId, req.query);

    return success(res, {
      message: 'Productos obtenidos correctamente.',
      data: result.products,
    });
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await productsService.createProduct(businessId, req.body);

    return success(res, {
      status: 201,
      message: 'Producto creado correctamente.',
      data: result.product,
    });
  } catch (e) {
    next(e);
  }
}

async function update(req, res, next) {
  try {
    const businessId = req.businessId;
    const productId = req.params.id;

    const result = await productsService.updateProduct(
      businessId,
      productId,
      req.body
    );

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Producto actualizado correctamente.',
      data: result.product,
    });
  } catch (e) {
    next(e);
  }
}

async function listPublic(req, res, next) {
  try {
    const result = await productsService.listPublicProducts(
      req.params.subdomain,
      req.query
    );

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Productos públicos obtenidos correctamente.',
      data: result.products,
    });
  } catch (e) {
    next(e);
  }
}

async function getPublicById(req, res, next) {
  try {
    const result = await productsService.getPublicProductById(
      req.params.subdomain,
      req.params.id
    );

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Detalle público del producto obtenido correctamente.',
      data: result.product,
    });
  } catch (e) {
    next(e);
  }
}

async function listPublicTopProducts(req, res, next) {
  try {
    const result = await productsService.listPublicTopProducts(req.params.subdomain);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Productos públicos más vendidos obtenidos correctamente.',
      data: result.products,
    });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  list,
  create,
  update,
  listPublic,
  getPublicById,
  listPublicTopProducts
};
