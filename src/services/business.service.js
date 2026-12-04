// src/services/business.service.js
const businessModel = require('../models/business.model');

async function getCurrentBusiness(businessId) {
  const business = await businessModel.getBusinessById(businessId);
  if (!business) {
    return { ok: false, status: 404, message: 'Negocio no encontrado.' };
  }
  return { ok: true, business };
}

async function getPublicBusinessBySubdomain(subdomain) {
  const business = await businessModel.findPublicBusinessBySubdomain(subdomain);

  if (!business) {
    return { ok: false, status: 404, message: 'Negocio no encontrado.' };
  }

  if (business.status !== 'ACTIVE') {
    return { ok: false, status: 403, message: 'Negocio inactivo.' };
  }

  if (business.subscription_end && new Date(business.subscription_end) < new Date()) {
    return { ok: false, status: 403, message: 'Suscripción vencida.' };
  }

  return { ok: true, business };
}

async function updateCurrentBusiness(businessId, data) {
  const updated = await businessModel.updateBusiness(businessId, data);
  if (!updated) {
    return { ok: false, status: 404, message: 'Negocio no encontrado.' };
  }
  return { ok: true, business: updated };
}

async function getCurrentBusinessContent(businessId) {
  const content = await businessModel.getBusinessContent(businessId);
  return {
    ok: true,
    content: content || {
      business_id: businessId,
      about_us: null,
      mission: null,
      vision: null,
      values: null,
      updated_at: null,
    },
  };
}

async function updateCurrentBusinessContent(businessId, data) {
  const updated = await businessModel.upsertBusinessContent(businessId, data);
  return { ok: true, content: updated };
}

async function getPublicBusinessContentBySubdomain(subdomain) {
  const business = await businessModel.findPublicBusinessBySubdomain(subdomain);

  if (!business) {
    return { ok: false, status: 404, message: 'Negocio no encontrado.' };
  }

  if (business.status !== 'ACTIVE') {
    return { ok: false, status: 403, message: 'Negocio inactivo.' };
  }

  if (business.subscription_end && new Date(business.subscription_end) < new Date()) {
    return { ok: false, status: 403, message: 'Suscripción vencida.' };
  }

  const content = await businessModel.getBusinessContent(business.id);

  if (!content) {
    return {
      ok: true,
      content: {
        business_id: business.id,
        about_us: null,
        mission: null,
        vision: null,
        values: null,
        updated_at: null,
      },
    };
  }

  return { ok: true, content };
}

module.exports = {
  getCurrentBusiness,
  getPublicBusinessBySubdomain,
  updateCurrentBusiness,
  getCurrentBusinessContent,
  updateCurrentBusinessContent,
  getPublicBusinessContentBySubdomain,
};