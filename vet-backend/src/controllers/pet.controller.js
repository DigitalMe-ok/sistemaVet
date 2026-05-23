// ============================================================
// PET CONTROLLER - CRUD de mascotas
// ============================================================

import prisma from '../config/database.js';
import { AppError } from '../middlewares/errorHandler.js';
import { successResponse, createdResponse, paginatedResponse, parsePagination } from '../utils/response.utils.js';

/**
 * GET /pets
 */
export const getPets = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const { search, species, ownerId } = req.query;

    const where = {
      isActive: true,
      ...(ownerId && { ownerId }),
      ...(species && { species }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { breed: { contains: search, mode: 'insensitive' } },
          { owner: { firstName: { contains: search, mode: 'insensitive' } } },
          { owner: { lastName: { contains: search, mode: 'insensitive' } } },
        ],
      }),
    };

    const [pets, total] = await Promise.all([
      prisma.pet.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          owner: { select: { id: true, firstName: true, lastName: true, phone: true } },
          _count: { select: { appointments: true, medicalRecords: true } },
        },
      }),
      prisma.pet.count({ where }),
    ]);

    return paginatedResponse(res, pets, total, page, limit);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /pets/:id
 */
export const getPetById = async (req, res, next) => {
  try {
    const pet = await prisma.pet.findUnique({
      where: { id: req.params.id },
      include: {
        owner: true,
        appointments: {
          orderBy: { date: 'desc' },
          take: 5,
          include: {
            veterinarian: { select: { firstName: true, lastName: true } },
          },
        },
        medicalRecords: {
          orderBy: { date: 'desc' },
          take: 5,
          include: {
            veterinarian: { select: { firstName: true, lastName: true } },
            vaccines: true,
            medications: true,
          },
        },
        reminders: {
          where: { status: 'PENDIENTE' },
          orderBy: { dueDate: 'asc' },
        },
      },
    });
    if (!pet) throw new AppError('Mascota no encontrada', 404);
    return successResponse(res, pet);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /pets
 */
export const createPet = async (req, res, next) => {
  try {
    const { name, species, breed, birthDate, age, weight, microchip, observations, ownerId } = req.body;

    // Verificar que el dueño existe
    const owner = await prisma.owner.findUnique({ where: { id: ownerId } });
    if (!owner) throw new AppError('Dueño no encontrado', 404);

    const pet = await prisma.pet.create({
      data: {
        name, species, breed, age: age ? parseInt(age) : null,
        weight: weight ? parseFloat(weight) : null,
        microchip, observations, ownerId,
        birthDate: birthDate ? new Date(birthDate) : null,
        photo: req.file ? `/uploads/${req.file.filename}` : null,
      },
      include: { owner: { select: { id: true, firstName: true, lastName: true } } },
    });

    return createdResponse(res, pet, 'Mascota registrada');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /pets/:id
 */
export const updatePet = async (req, res, next) => {
  try {
    const { name, species, breed, birthDate, age, weight, microchip, observations } = req.body;

    const updateData = {
      name, species, breed, microchip, observations,
      age: age !== undefined ? parseInt(age) : undefined,
      weight: weight !== undefined ? parseFloat(weight) : undefined,
      birthDate: birthDate ? new Date(birthDate) : undefined,
    };

    if (req.file) {
      updateData.photo = `/uploads/${req.file.filename}`;
    }

    const pet = await prisma.pet.update({
      where: { id: req.params.id },
      data: updateData,
      include: { owner: { select: { id: true, firstName: true, lastName: true } } },
    });

    return successResponse(res, pet, 'Mascota actualizada');
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /pets/:id - Soft delete
 */
export const deletePet = async (req, res, next) => {
  try {
    await prisma.pet.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });
    return successResponse(res, null, 'Mascota eliminada');
  } catch (error) {
    next(error);
  }
};
