// ============================================================
// REMINDER CONTROLLER - Sistema de recordatorios
// ============================================================

import prisma from '../config/database.js';
import { AppError } from '../middlewares/errorHandler.js';
import { successResponse, createdResponse, paginatedResponse, parsePagination } from '../utils/response.utils.js';

/**
 * GET /reminders
 */
export const getReminders = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const { petId, status, type, upcoming } = req.query;

    const where = {
      ...(petId && { petId }),
      ...(status && { status }),
      ...(type && { type }),
      ...(upcoming === 'true' && {
        dueDate: { gte: new Date() },
        status: 'PENDIENTE',
      }),
    };

    const [reminders, total] = await Promise.all([
      prisma.reminder.findMany({
        where,
        skip,
        take: limit,
        orderBy: { dueDate: 'asc' },
        include: {
          pet: {
            select: {
              id: true, name: true, species: true,
              owner: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
            },
          },
        },
      }),
      prisma.reminder.count({ where }),
    ]);

    return paginatedResponse(res, reminders, total, page, limit);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /reminders/overdue - Recordatorios vencidos
 */
export const getOverdueReminders = async (req, res, next) => {
  try {
    const reminders = await prisma.reminder.findMany({
      where: { dueDate: { lt: new Date() }, status: 'PENDIENTE' },
      orderBy: { dueDate: 'asc' },
      include: {
        pet: {
          select: {
            id: true, name: true,
            owner: { select: { firstName: true, lastName: true, email: true, phone: true } },
          },
        },
      },
    });
    return successResponse(res, reminders);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /reminders/:id
 */
export const getReminderById = async (req, res, next) => {
  try {
    const reminder = await prisma.reminder.findUnique({
      where: { id: req.params.id },
      include: {
        pet: { include: { owner: true } },
      },
    });
    if (!reminder) throw new AppError('Recordatorio no encontrado', 404);
    return successResponse(res, reminder);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /reminders
 */
export const createReminder = async (req, res, next) => {
  try {
    const { petId, type, title, description, dueDate } = req.body;

    const reminder = await prisma.reminder.create({
      data: {
        petId, type, title, description,
        dueDate: new Date(dueDate),
        status: 'PENDIENTE',
      },
      include: {
        pet: { select: { id: true, name: true } },
      },
    });

    return createdResponse(res, reminder, 'Recordatorio creado');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /reminders/:id
 */
export const updateReminder = async (req, res, next) => {
  try {
    const { title, description, dueDate, status } = req.body;

    const reminder = await prisma.reminder.update({
      where: { id: req.params.id },
      data: {
        title, description, status,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        sentAt: status === 'ENVIADO' ? new Date() : undefined,
      },
    });

    return successResponse(res, reminder, 'Recordatorio actualizado');
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /reminders/:id
 */
export const deleteReminder = async (req, res, next) => {
  try {
    await prisma.reminder.delete({ where: { id: req.params.id } });
    return successResponse(res, null, 'Recordatorio eliminado');
  } catch (error) {
    next(error);
  }
};
