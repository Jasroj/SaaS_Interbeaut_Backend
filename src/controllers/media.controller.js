// src/controllers/media.controller.js
const mediaService = require('../services/media.service');
const { success, error } = require('../utils/response');

async function uploadFile(req, res) {
  const businessId = req.businessId;
  const user = req.user;

  try {
    const data = await mediaService.uploadFile({
      businessId,
      userId: user?.id || null,
      entityType: req.body.entityType,
      entityId: req.body.entityId || null,
      file: req.file,
    });

    return success(res, {
      status: 201,
      message: 'Archivo subido correctamente',
      data,
    });
  } catch (e) {
    return error(res, e);
  }
}

async function deleteFile(req, res) {
  const businessId = req.businessId;

  try {
    await mediaService.deleteFile({
      businessId,
      mediaId: req.params.id,
    });

    return success(res, {
      status: 200,
      message: 'Archivo eliminado correctamente',
      data: null,
    });
  } catch (e) {
    return error(res, e);
  }
}

async function getFileById(req, res) {
  const businessId = req.businessId;

  try {
    const data = await mediaService.getFileById({
      businessId,
      mediaId: req.params.id,
    });

    return success(res, {
      status: 200,
      message: 'Archivo encontrado',
      data,
    });
  } catch (e) {
    return error(res, e);
  }
}

async function getBusinessMedia(req, res) {
  const businessId = req.businessId;

  try {
    const data = await mediaService.getBusinessMedia({
      businessId,
    });

    return success(res, {
      status: 200,
      message: 'Media del negocio',
      data,
    });
  } catch (e) {
    return error(res, e);
  }
}

async function getServiceMedia(req, res) {
  const businessId = req.businessId;

  try {
    const data = await mediaService.getServiceMedia({
      businessId,
      serviceId: req.params.serviceId,
    });

    return success(res, {
      status: 200,
      message: 'Media del servicio',
      data,
    });
  } catch (e) {
    return error(res, e);
  }
}

async function getProductMedia(req, res) {
  const businessId = req.businessId;

  try {
    const data = await mediaService.getProductMedia({
      businessId,
      productId: req.params.productId,
    });

    return success(res, {
      status: 200,
      message: 'Media del producto',
      data,
    });
  } catch (e) {
    return error(res, e);
  }
}

module.exports = {
  uploadFile,
  deleteFile,
  getFileById,
  getBusinessMedia,
  getServiceMedia,
  getProductMedia,
};