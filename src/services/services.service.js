// src/services/services.service.js
const servicesModel = require('../models/services.model');
const businessModel = require('../models/business.model');

async function listCategories(businessId) {
  const categories = await servicesModel.listCategories(businessId);
  return { ok: true, categories };
}

async function createCategory(businessId, { name, required_specialty }) {
  const category = await servicesModel.createCategory(businessId, { name, required_specialty, });
  return { ok: true, category };
}

async function updateCategory(businessId, categoryId, data) {
  const existing = await servicesModel.getCategoryById(businessId, categoryId);
  if (!existing) {
    return { ok: false, status: 404, message: 'Categoría no encontrada.' };
  }

  const updated = await servicesModel.updateCategory(businessId, categoryId, {
    name: data.name,
    required_specialty: data.required_specialty,
  });

  return { ok: true, category: updated };
}

async function listServices(businessId, filters) {
  const services = await servicesModel.listServices(businessId, {
    ...filters,
    sort: 'created_desc',
  });
  return { ok: true, services };
}

async function createService(businessId, data) {
  try {
    const service = await servicesModel.createService(businessId, data);
    return { ok: true, service };
  } catch (err) {
    if (err.code === "23505") {
      return {
        ok: false,
        status: 400,
        message: "Ya existe un servicio con ese nombre.",
      };
    }

    throw err;
  }
}

async function updateService(businessId, serviceId, data) {
  const existing = await servicesModel.getServiceById(businessId, serviceId);

  if (!existing) {
    return {
      ok: false,
      status: 404,
      message: "Servicio no encontrado.",
    };
  }

  try {
    const updated = await servicesModel.updateService(businessId, serviceId, data);

    return { ok: true, service: updated };
  } catch (err) {
    if (err.code === "23505") {
      return {
        ok: false,
        status: 400,
        message: "Ya existe un servicio con ese nombre.",
      };
    }

    throw err;
  }
}

async function listPublicCategories(subdomain) {
  const business = await require('../models/business.model').findPublicBusinessBySubdomain(subdomain);

  if (!business) {
    return { ok: false, status: 404, message: 'Negocio no encontrado.' };
  }

  if (business.status !== 'ACTIVE') {
    return { ok: false, status: 403, message: 'Negocio inactivo.' };
  }

  const categories = await servicesModel.listCategories(business.id);
  return { ok: true, categories };
}

async function listPublicServices(subdomain, filters) {
  const business = await businessModel.findPublicBusinessBySubdomain(subdomain);

  if (!business) {
    return { ok: false, status: 404, message: 'Negocio no encontrado.' };
  }

  if (business.status !== 'ACTIVE') {
    return { ok: false, status: 403, message: 'Negocio inactivo.' };
  }

  const services = await servicesModel.listServices(business.id, {
    ...filters,
    active: true,
    sort: 'name_asc',
  });

  const servicesWithImages = await Promise.all(
    services.map(async (service) => {
      const images = await servicesModel.getServiceImages(service.id);

      return {
        ...service,
        images,
        main_image_url: images[0]?.image_url || null,
      };
    })
  );

  return { ok: true, services: servicesWithImages };
};


async function getPublicServiceById(subdomain, serviceId) {
  const business = await businessModel.findPublicBusinessBySubdomain(subdomain);

  if (!business) {
    return { ok: false, status: 404, message: 'Negocio no encontrado.' };
  }

  if (business.status !== 'ACTIVE') {
    return { ok: false, status: 403, message: 'Negocio inactivo.' };
  }

  const service = await servicesModel.getPublicServiceDetail(business.id, serviceId);

  if (!service) {
    return { ok: false, status: 404, message: 'Servicio no encontrado.' };
  }

  const images = await servicesModel.getServiceImages(service.id);

  return {
    ok: true,
    service: {
      ...service,
      images,
      main_image_url: images[0]?.image_url || null,
    },
  };
}

async function listPublicTopServices(subdomain) {
  const business = await businessModel.findPublicBusinessBySubdomain(subdomain);

  if (!business) {
    return { ok: false, status: 404, message: 'Negocio no encontrado.' };
  }

  if (business.status !== 'ACTIVE') {
    return { ok: false, status: 403, message: 'Negocio inactivo.' };
  }

  const services = await servicesModel.listPublicTopServices(business.id, 6);

  const servicesWithImages = await Promise.all(
    services.map(async (service) => {
      const images = await servicesModel.getServiceImages(service.id);

      return {
        ...service,
        images,
        main_image_url: images[0]?.image_url || null,
      };
    })
  );

  return { ok: true, services: servicesWithImages };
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
