// ============================================================
// DASHBOARD CONTROLLER - Estadísticas y métricas
// ============================================================

import prisma from '../config/database.js';
import { successResponse } from '../utils/response.utils.js';

/**
 * GET /dashboard/stats - Estadísticas principales
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);

    const [
      todayAppointments,
      pendingAppointments,
      totalPets,
      totalOwners,
      newPetsThisMonth,
      upcomingAppointments,
      overdueReminders,
      appointmentsByStatus,
    ] = await Promise.all([
      // Turnos de hoy
      prisma.appointment.count({
        where: { date: { gte: startOfDay, lte: endOfDay } },
      }),
      // Turnos pendientes totales
      prisma.appointment.count({
        where: { status: 'PENDIENTE', date: { gte: new Date() } },
      }),
      // Total de mascotas activas
      prisma.pet.count({ where: { isActive: true } }),
      // Total de dueños activos
      prisma.owner.count({ where: { isActive: true } }),
      // Nuevas mascotas este mes
      prisma.pet.count({
        where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
      }),
      // Próximos 5 turnos
      prisma.appointment.findMany({
        where: { date: { gte: new Date() }, status: { in: ['PENDIENTE', 'CONFIRMADO'] } },
        orderBy: { date: 'asc' },
        take: 5,
        include: {
          pet: { select: { name: true, species: true } },
          veterinarian: { select: { firstName: true, lastName: true } },
        },
      }),
      // Recordatorios vencidos
      prisma.reminder.count({
        where: { dueDate: { lt: new Date() }, status: 'PENDIENTE' },
      }),
      // Turnos por estado
      prisma.appointment.groupBy({
        by: ['status'],
        _count: { status: true },
        where: { date: { gte: startOfMonth, lte: endOfMonth } },
      }),
    ]);

    const stats = {
      today: {
        appointments: todayAppointments,
        pendingAppointments,
      },
      totals: {
        pets: totalPets,
        owners: totalOwners,
        newPetsThisMonth,
        overdueReminders,
      },
      upcomingAppointments,
      appointmentsByStatus: appointmentsByStatus.reduce((acc, item) => {
        acc[item.status] = item._count.status;
        return acc;
      }, {}),
    };

    return successResponse(res, stats);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /dashboard/appointments-chart - Datos para gráfico de turnos
 */
export const getAppointmentsChart = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const daysInt = Math.min(365, Math.max(7, parseInt(days)));

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysInt);

    const appointments = await prisma.appointment.findMany({
      where: { date: { gte: startDate } },
      select: { date: true, status: true },
    });

    // Agrupar por día
    const byDay = {};
    appointments.forEach((a) => {
      const day = a.date.toISOString().split('T')[0];
      if (!byDay[day]) byDay[day] = { date: day, total: 0, completados: 0, cancelados: 0 };
      byDay[day].total++;
      if (a.status === 'COMPLETADO') byDay[day].completados++;
      if (a.status === 'CANCELADO') byDay[day].cancelados++;
    });

    const chartData = Object.values(byDay).sort((a, b) => a.date.localeCompare(b.date));
    return successResponse(res, chartData);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /dashboard/species-distribution - Distribución de especies
 */
export const getSpeciesDistribution = async (req, res, next) => {
  try {
    const distribution = await prisma.pet.groupBy({
      by: ['species'],
      _count: { species: true },
      where: { isActive: true },
      orderBy: { _count: { species: 'desc' } },
    });

    const data = distribution.map((item) => ({
      species: item.species,
      count: item._count.species,
    }));

    return successResponse(res, data);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /dashboard/upcoming-vaccines - Vacunas próximas a vencer
 */
export const getUpcomingVaccines = async (req, res, next) => {
  try {
    const nextMonth = new Date();
    nextMonth.setDate(nextMonth.getDate() + 30);

    const vaccines = await prisma.vaccine.findMany({
      where: {
        nextDueDate: { gte: new Date(), lte: nextMonth },
      },
      include: {
        medicalRecord: {
          include: {
            pet: {
              select: {
                id: true, name: true, species: true,
                owner: { select: { firstName: true, lastName: true, phone: true, email: true } },
              },
            },
          },
        },
      },
      orderBy: { nextDueDate: 'asc' },
      take: 20,
    });

    return successResponse(res, vaccines);
  } catch (error) {
    next(error);
  }
};
