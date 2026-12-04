// src/controllers/users.controller.js
const usersService = require('../services/users.service');
const { success, error } = require('../utils/response');

async function list(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await usersService.listUsers(businessId, req.query);

    return success(res, {
      message: 'Usuarios obtenidos correctamente.',
      data: result.users,
    });
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const businessId = req.businessId;
    const result = await usersService.createReceptionistUser(businessId, req.body);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      status: 201,
      message: 'Usuario RECEPTIONIST creado correctamente.',
      data: result.user,
    });
  } catch (e) {
    next(e);
  }
}

async function update(req, res, next) {
  try {
    const businessId = req.businessId;
    const userId = req.params.id;

    const result = await usersService.updateUser(businessId, userId, req.body);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Usuario actualizado correctamente.',
      data: result.user,
    });
  } catch (e) {
    next(e);
  }
}

async function updatePassword(req, res, next) {
  try {
    const businessId = req.businessId;
    const userId = req.params.id;

    const result = await usersService.updateUserPassword(
      businessId,
      userId,
      req.body
    );

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Contraseña actualizada correctamente.',
      data: result.user,
    });
  } catch (e) {
    next(e);
  }
}

async function getMe(req, res, next) {
  try {
    const userId = req.user.id;
    const result = await usersService.getMyProfile(userId);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Perfil obtenido correctamente.',
      data: result.user,
    });
  } catch (e) {
    next(e);
  }
}

async function updateMe(req, res, next) {
  try {
    const userId = req.user.id;
    const result = await usersService.updateMyProfile(userId, req.body);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Perfil actualizado correctamente.',
      data: result.user,
    });
  } catch (e) {
    next(e);
  }
}

async function updateMyPassword(req, res, next) {
  try {
    const userId = req.user.id;
    const result = await usersService.updateMyOwnPassword(userId, req.body);

    if (!result.ok) {
      return error(res, { status: result.status, message: result.message });
    }

    return success(res, {
      message: 'Contraseña actualizada correctamente.',
      data: result.user,
    });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  list,
  create,
  update,
  updatePassword,
  getMe,
  updateMe,
  updateMyPassword,
};

