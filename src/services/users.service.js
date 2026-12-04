// src/services/users.service.js
const usersModel = require('../models/users.model');
const authModel = require('../models/auth.model');
const { hashPassword, comparePassword } = require('../utils/password');

async function listUsers(businessId, filters) {
  const users = await usersModel.listBusinessUsers(businessId, filters);
  return { ok: true, users };
}

async function createReceptionistUser(businessId, data) {
  const { first_name, last_name, email, password, is_active, must_change_password } = data;

  const role = 'RECEPTIONIST';

  const password_hash = await hashPassword(password);

  try {
    const user = await usersModel.createBusinessUser(businessId, {
      role,
      first_name,
      last_name,
      email,
      password_hash,
      is_active,
      must_change_password: must_change_password === true,
    });

    return { ok: true, user };
  } catch (err) {
    if (err.code === '23505') {
      return {
        ok: false,
        status: 409,
        message: 'Ya existe un usuario con ese correo.',
      };
    }
    throw err;
  }
}

async function updateUser(businessId, userId, data) {
  const existing = await usersModel.findUserByIdAndBusiness(businessId, userId);
  if (!existing) {
    return { ok: false, status: 404, message: 'Usuario no encontrado.' };
  }

  // No permitimos cambiar role desde aquí (por seguridad)
  const updated = await usersModel.updateBusinessUser(businessId, userId, data);
  return { ok: true, user: updated };
}

async function updateUserPassword(businessId, userId, data) {
  const existing = await usersModel.findUserByIdAndBusiness(businessId, userId);
  if (!existing) {
    return { ok: false, status: 404, message: 'Usuario no encontrado.' };
  }

  const password_hash = await hashPassword(data.new_password);
  const must_change_password =
    typeof data.must_change_password === 'boolean'
      ? data.must_change_password
      : false;

  const updated = await usersModel.updateUserPassword(
    businessId,
    userId,
    password_hash,
    must_change_password
  );

  return { ok: true, user: updated };
}

async function getMyProfile(userId) {
  const user = await authModel.findUserSafeById(userId);

  if (!user) {
    return { ok: false, status: 404, message: 'Usuario no encontrado.' };
  }

  return { ok: true, user };
}

async function updateMyProfile(userId, data) {
  const existing = await authModel.findUserSafeById(userId);

  if (!existing) {
    return { ok: false, status: 404, message: 'Usuario no encontrado.' };
  }

  try {
    const updated = await usersModel.updateOwnProfile(userId, data);
    return { ok: true, user: updated };
  } catch (err) {
    if (err.code === '23505') {
      return {
        ok: false,
        status: 409,
        message: 'Ya existe un usuario con ese correo.',
      };
    }
    throw err;
  }
}

async function updateMyOwnPassword(userId, data) {
  const fullUser = await usersModel.findUserWithPasswordById(userId);

  if (!fullUser) {
    return { ok: false, status: 404, message: 'Usuario no encontrado.' };
  }

  const valid = await comparePassword(data.current_password, fullUser.password_hash);

  if (!valid) {
    return { ok: false, status: 400, message: 'La contraseña actual es incorrecta.' };
  }

  const password_hash = await hashPassword(data.new_password);
  const updated = await usersModel.updateOwnPassword(userId, password_hash);

  return { ok: true, user: updated };
}

module.exports = {
  listUsers,
  createReceptionistUser,
  updateUser,
  updateUserPassword,
  getMyProfile,
  updateMyProfile,
  updateMyOwnPassword,
};

