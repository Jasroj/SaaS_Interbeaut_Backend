// src/controllers/staff.controller.js
const staffService = require('../services/staff.service');
const { success, error } = require('../utils/response');

async function list(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await staffService.listStaff(businessId);

    return success(res, {
      message: 'Staff obtenido correctamente.',
      data: result.staff,
    });
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await staffService.createStaff(businessId, req.body);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      status: 201,
      message: 'Miembro de staff creado correctamente.',
      data: result.staff,
    });
  } catch (e) {
    next(e);
  }
}

async function update(req, res, next) {
  try {
    const businessId = req.businessId;
    const staffId = req.params.id;

    const result = await staffService.updateStaff(businessId, staffId, req.body);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Miembro de staff actualizado correctamente.',
      data: result.staff,
    });
  } catch (e) {
    next(e);
  }
}

async function createUnavailability(req, res, next) {
  try {
    const businessId = req.businessId;
    const staffId = req.params.id;

    const createdBy = req.user?.id || null;

    const result = await staffService.createUnavailability(businessId, staffId, {
      ...req.body,
      created_by: createdBy,
    });

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      status: 201,
      message: 'Bloqueo creado correctamente.',
      data: result.unavailability,
    });
  } catch (e) {
    next(e);
  }
}

async function listUnavailability(req, res, next) {
  try {
    const businessId = req.businessId;
    const staffId = req.params.id;

    const result = await staffService.listUnavailability(businessId, staffId, req.query);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Bloqueos obtenidos correctamente.',
      data: result.unavailability,
    });
  } catch (e) {
    next(e);
  }
}

async function listSpecialties(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await staffService.listSpecialties(businessId);

    return success(res, {
      message: 'Especialidades obtenidas correctamente.',
      data: result.specialties,
    });
  } catch (e) {
    next(e);
  }
}

async function deleteUnavailability(req, res, next) {
  try {
    const businessId = req.businessId;
    const unavailabilityId = req.params.unavailabilityId;

    const result = await staffService.deleteUnavailability(businessId, unavailabilityId);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Bloqueo eliminado correctamente.',
    });
  } catch (e) {
    next(e);
  }
}

async function getFutureAppointmentsSummary(req, res, next) {
  try {
    const businessId = req.businessId;
    const staffId = req.params.id;

    const result = await staffService.getFutureAppointmentsSummary(businessId, staffId);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Resumen de citas futuras obtenido correctamente.',
      data: result.summary,
    });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  list,
  create,
  update,
  createUnavailability,
  listUnavailability,
  listSpecialties,
  deleteUnavailability,
  getFutureAppointmentsSummary,
};
