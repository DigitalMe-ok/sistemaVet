// ============================================================
// USER CONTROLLER - CRUD de usuarios del sistema
// ============================================================

import bcrypt from 'bcryptjs';
import prisma from '../config/database.js';
import { AppError } from '../middlewares/errorHandler.js';
import { successResponse, createdResponse, paginatedResponse, parsePagination } from '../utils/response.utils.js';

const USER_SELECT = {
  id: true, email: true, firstName: true, lastName: true,
  phone: true, role: true, avatar: true, isActive: true,
  lastLogin: true, createdAt: true, updatedAt: true,
};

/**
 * GET /users - Listar usuarios
 */
export const getUsers = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const { search, role, isActive } = req.query;

    const where = {
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(role && { role }),
      ...(isActive !== undefined && { isActive: isActive === 'true' }),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({ where, select: USER_SELECT, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      prisma.user.count({ where }),
    ]);

    return paginatedResponse(res, users, total, page, limit);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /users/:id
 */
export const getUserById = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: USER_SELECT,
    });
    if (!user) throw new AppError('Usuario no encontrado', 404);
    return successResponse(res, user);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /users
 */
export const createUser = async (req, res, next) => {
  try {
    const { email, password, firstName, lastName, phone, role } = req.body;

    const hashedPassword = await bcrypt.hash(
      password,
      parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12
    );

    const user = await prisma.user.create({
      data: { email, password: hashedPassword, firstName, lastName, phone, role },
      select: USER_SELECT,
    });

    return createdResponse(res, user, 'Usuario creado');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /users/:id
 */
export const updateUser = async (req, res, next) => {
  try {
    const { firstName, lastName, phone, role, isActive } = req.body;

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { firstName, lastName, phone, role, isActive },
      select: USER_SELECT,
    });

    return successResponse(res, user, 'Usuario actualizado');
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /users/:id/password
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.params.id;

    // Solo el propio usuario o admin puede cambiar contraseña
    if (req.user.id !== userId && req.user.role !== 'ADMIN') {
      throw new AppError('Sin permiso para esta acción', 403);
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppError('Usuario no encontrado', 404);

    // Admin puede cambiar sin currentPassword
    if (req.user.role !== 'ADMIN') {
      const valid = await bcrypt.compare(currentPassword, user.password);
      if (!valid) throw new AppError('Contraseña actual incorrecta', 400);
    }

    const hashed = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12);
    await prisma.user.update({ where: { id: userId }, data: { password: hashed, refreshToken: null } });

    return successResponse(res, null, 'Contraseña actualizada');
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /users/:id - Soft delete
 */
export const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      throw new AppError('No puedes eliminar tu propio usuario', 400);
    }

    await prisma.user.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });

    return successResponse(res, null, 'Usuario desactivado');
  } catch (error) {
    next(error);
  }
};
