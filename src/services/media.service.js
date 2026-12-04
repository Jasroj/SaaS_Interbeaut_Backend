// src/services/media.service.js
const mediaModel = require('../models/media.model');
const { uploadToCloudinary } = require('../libs/cloudinaryUpload');

function mapPgError(err) {
  if (err?.code === '23503') {
    return { status: 400, message: 'Referencia inválida (FK)' };
  }
  if (err?.code === '22P02') {
    return { status: 400, message: 'Datos inválidos' };
  }
  return { status: 500, message: 'Error interno', errors: err?.detail || null };
}

function ensureFile(file) {
  if (!file) {
    throw { status: 400, message: 'No se recibió el archivo (campo "file")' };
  }
}

async function uploadFile({ businessId, userId, entityType, entityId, file }) {
  if (!businessId) {
    throw { status: 400, message: 'No hay negocio asociado al tenant' };
  }

  ensureFile(file);

  const allowedMime = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedMime.includes(file.mimetype)) {
    throw { status: 400, message: 'Tipo de archivo no permitido' };
  }

  const uploaded = await uploadToCloudinary(
    file,
    businessId,
    entityType
  );

  const publicUrl = uploaded.secure_url;

  try {
    if (entityType === 'BUSINESS') {
      // actualizar logo del negocio
      const prev = await mediaModel.getBusinessLogo({ businessId });

      const updated = await mediaModel.setBusinessLogo({
        businessId,
        url: publicUrl,
      });

      return {
        entityType: 'BUSINESS',
        business_id: updated.id,
        logo_url: updated.logo_url,
      };
    }

    if (entityType === 'SERVICE') {
      const img = await mediaModel.insertServiceImage({
        businessId,
        serviceId: entityId,
        url: publicUrl,
      });
      if (!img) {
        throw { status: 400, message: 'Servicio no encontrado para este negocio' };
      }
      return {
        entityType: 'SERVICE',
        ...img,
      };
    }

    if (entityType === 'PRODUCT') {
      const img = await mediaModel.insertProductImage({
        businessId,
        productId: entityId,
        url: publicUrl,
      });
      if (!img) {
        throw { status: 400, message: 'Producto no encontrado para este negocio' };
      }
      return {
        entityType: 'PRODUCT',
        ...img,
      };
    }

    throw { status: 400, message: 'entityType inválido' };
  } catch (err) {
    const mapped = mapPgError(err);
    throw { ok: false, ...mapped };
  }
}

async function deleteFile({ businessId, mediaId }) {
  const media = await mediaModel.getMediaById({
    businessId,
    id: mediaId,
  });

  if (!media) {
    throw { status: 404, message: 'Archivo no encontrado' };
  }

  if (media.entity_type === 'SERVICE') {
    await mediaModel.deleteServiceImage({ id: media.id });
  } else if (media.entity_type === 'PRODUCT') {
    await mediaModel.deleteProductImage({ id: media.id });
  }
}

async function getFileById({ businessId, mediaId }) {
  const media = await mediaModel.getMediaById({ businessId, id: mediaId });
  if (!media) {
    throw { status: 404, message: 'Archivo no encontrado' };
  }
  return media;
}

async function getBusinessMedia({ businessId }) {
  const row = await mediaModel.getBusinessLogo({ businessId });
  return row ? { business_id: row.id, logo_url: row.logo_url } : null;
}

async function getServiceMedia({ businessId, serviceId }) {
  return mediaModel.getServiceImages({ businessId, serviceId });
}

async function getProductMedia({ businessId, productId }) {
  return mediaModel.getProductImages({ businessId, productId });
}

module.exports = {
  uploadFile,
  deleteFile,
  getFileById,
  getBusinessMedia,
  getServiceMedia,
  getProductMedia,
};