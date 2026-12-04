// src/services/products.service.js
const productsModel = require('../models/products.model');
const businessModel = require('../models/business.model');

async function listProducts(businessId, filters) {
  const products = await productsModel.listProducts(businessId, {
    ...filters,
    sort: 'created_desc',
  });
  return { ok: true, products };
}

async function createProduct(businessId, data) {
  const product = await productsModel.createProduct(businessId, data);
  return { ok: true, product };
}

async function updateProduct(businessId, productId, data) {
  const existing = await productsModel.getProductById(businessId, productId);
  if (!existing) {
    return { ok: false, status: 404, message: 'Producto no encontrado.' };
  }

  const updated = await productsModel.updateProduct(businessId, productId, data);
  return { ok: true, product: updated };
}

async function listPublicProducts(subdomain, filters) {
  const business = await businessModel.findPublicBusinessBySubdomain(subdomain);

  if (!business) {
    return { ok: false, status: 404, message: 'Negocio no encontrado.' };
  }

  if (business.status !== 'ACTIVE') {
    return { ok: false, status: 403, message: 'Negocio inactivo.' };
  }

  const products = await productsModel.listProducts(business.id, {
    ...filters,
    active: true,
    sort: 'name_asc',
  });

  const productsWithImages = await Promise.all(
    products.map(async (product) => {
      const images = await productsModel.getProductImages(product.id);

      return {
        ...product,
        main_image_url: images[0]?.image_url || null,
      };
    })
  );

  return { ok: true, products: productsWithImages };
}

async function getPublicProductById(subdomain, productId) {
  const business = await businessModel.findPublicBusinessBySubdomain(subdomain);

  if (!business) {
    return { ok: false, status: 404, message: 'Negocio no encontrado.' };
  }

  if (business.status !== 'ACTIVE') {
    return { ok: false, status: 403, message: 'Negocio inactivo.' };
  }

  const product = await productsModel.getPublicProductDetail(business.id, productId);

  if (!product) {
    return { ok: false, status: 404, message: 'Producto no encontrado.' };
  }

  const images = await productsModel.getProductImages(product.id);

  return {
    ok: true,
    product: {
      ...product,
      images,
      main_image_url: images[0]?.image_url || null,
    },
  };
}

async function listPublicTopProducts(subdomain) {
  const business = await businessModel.findPublicBusinessBySubdomain(subdomain);

  if (!business) {
    return { ok: false, status: 404, message: 'Negocio no encontrado.' };
  }

  if (business.status !== 'ACTIVE') {
    return { ok: false, status: 403, message: 'Negocio inactivo.' };
  }

  const products = await productsModel.listPublicTopProducts(business.id, 6);

  const productsWithImages = await Promise.all(
    products.map(async (product) => {
      const images = await productsModel.getProductImages(product.id);

      return {
        ...product,
        main_image_url: images[0]?.image_url || null,
      };
    })
  );

  return { ok: true, products: productsWithImages };
}

module.exports = {
  listProducts,
  createProduct,
  updateProduct,
  listPublicProducts,
  getPublicProductById,
  listPublicTopProducts
};
