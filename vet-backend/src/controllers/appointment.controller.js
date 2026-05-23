// ============================================================
// APPOINTMENT CONTROLLER - CRUD de turnos
// ============================================================

import prisma from '../config/database.js';
import { AppError } from '../middlewares/errorHandler.js';
import { successResponse, createdResponse, paginatedResponse, parsePagination } from '../utils/response.utils.js';

const APPOINTMENT_INCLUDE = {
  pet: {
    select: {
      id: true, name: true, species: true, breed: true, photo: true,
      owner: { select: { id: true, firstName: true, lastName: true, phone: true, email: true } },
    },
  },
  veterinarian: { select: { id: true, firstName: true, lastName: true, email: true } },
};

/**
 * GET /appointments
 */
export const getAppointments = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const { status, veterinarianId, petId, date, dateFrom, dateTo } = req.query;

    const where = {
      ...(status && { status }),
      ...(veterinarianId && { veterinarianId }),
      ...(petId && { petId }),
      ...(date && {
        date: {
          gte: new Date(`${date}T00:00:00`),
          lte: new Date(`${date}T23:59:59`),
        },
      }),
      ...(!date && dateFrom && dateTo && {
        date: {
          gte: new Date(dateFrom),
          lte: new Date(dateTo),
        },
      }),
    };

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: 'asc' },
        include: APPOINTMENT_INCLUDE,
      }),
      prisma.appointment.count({ where }),
    ]);

    return paginatedResponse(res, appointments, total, page, limit);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /appointments/today
 */
export const getTodayAppointments = async (req, res, next) => {
  try {
    const today = new Date();
    const start = new Date(today.setHours(0, 0, 0, 0));
    const end = new Date(today.setHours(23, 59, 59, 999));

    const appointments = await prisma.appointment.findMany({
      where: { date: { gte: start, lte: end } },
      orderBy: { date: 'asc' },
      include: APPOINTMENT_INCLUDE,
    });

    return successResponse(res, appointments);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /appointments/:id
 */
export const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await prisma.appointment.findUnique({
      where: { id: req.params.id },
      include: APPOINTMENT_INCLUDE,
    });
    if (!appointment) throw new AppError('Turno no encontrado', 404);
    return successResponse(res, appointment);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /appointments
 */
export const createAppointment = async (req, res, next) => {
  try {
    const { date, duration, reason, notes, petId, veterinarianId } = req.body;

    const appointment = await prisma.appointment.create({
      data: {
        date: new Date(date),
        duration: duration || 30,
        reason,
        notes,
        petId,
        veterinarianId,
        status: 'PENDIENTE',
      },
      include: APPOINTMENT_INCLUDE,
    });

    return createdResponse(res, appointment, 'Turno creado');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /appointments/:id
 */
export const updateAppointment = async (req, res, next) => {
  try {
    const { date, duration, reason, notes, status, petId, veterinarianId } = req.body;

    const appointment = await prisma.appointment.update({
      where: { id: req.params.id },
      data: {
        ...(date && { date: new Date(date) }),
        ...(duration && { duration }),
        ...(reason && { reason }),
        ...(notes !== undefined && { notes }),
        ...(status && { status }),
        ...(petId && { petId }),
        ...(veterinarianId && { veterinarianId }),
      },
      include: APPOINTMENT_INCLUDE,
    });

    return successResponse(res, appointment, 'Turno actualizado');
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /appointments/:id/status
 */
export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['PENDIENTE', 'CONFIRMADO', 'COMPLETADO', 'CANCELADO'];
    if (!validStatuses.includes(status)) {
      throw new AppError('Estado inválido', 400);
    }

    const appointment = await prisma.appointment.update({
      where: { id: req.params.id },
      data: { status },
      include: APPOINTMENT_INCLUDE,
    });

    return successResponse(res, appointment, `Turno ${status.toLowerCase()}`);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /appointments/:id
 */
export const deleteAppointment = async (req, res, next) => {
  try {
    await prisma.appointment.update({
      where: { id: req.params.id },
      data: { status: 'CANCELADO' },
    });
    return successResponse(res, null, 'Turno cancelado');
  } catch (error) {
    next(error);
  }
};
