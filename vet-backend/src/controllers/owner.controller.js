// ============================================================
// OWNER CONTROLLER - CRUD de dueños de mascotas
// ============================================================

import prisma from '../config/database.js';
import { AppError } from '../middlewares/errorHandler.js';
import { successResponse, createdResponse, paginatedResponse, parsePagination } from '../utils/response.utils.js';

/**
 * GET /owners
 */
export const getOwners = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const { search } = req.query;

    const where = {
      isActive: true,
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [owners, total] = await Promise.all([
      prisma.owner.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { pets: true } } },
      }),
      prisma.owner.count({ where }),
    ]);

    return paginatedResponse(res, owners, total, page, limit);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /owners/:id
 */
export const getOwnerById = async (req, res, next) => {
  try {
    const owner = await prisma.owner.findUnique({
      where: { id: req.params.id },
      include: {
        pets: {
          where: { isActive: true },
          include: {
            _count: { select: { appointments: true, medicalRecords: true } },
          },
        },
      },
    });
    if (!owner) throw new AppError('Dueño no encontrado', 404);
    return successResponse(res, owner);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /owners
 */
export const createOwner = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, address, city, notes } = req.body;

    const owner = await prisma.owner.create({
      data: { firstName, lastName, email, phone, address, city, notes },
    });

    return createdResponse(res, owner, 'Dueño registrado');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /owners/:id
 */
export const updateOwner = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, address, city, notes } = req.body;

    const owner = await prisma.owner.update({
      where: { id: req.params.id },
      data: { firstName, lastName, email, phone, address, city, notes },
    });

    return successResponse(res, owner, 'Dueño actualizado');
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /owners/:id - Soft delete
 */
export const deleteOwner = async (req, res, next) => {
  try {
    await prisma.owner.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });
    return successResponse(res, null, 'Dueño eliminado');
  } catch (error) {
    next(error);
  }
};
