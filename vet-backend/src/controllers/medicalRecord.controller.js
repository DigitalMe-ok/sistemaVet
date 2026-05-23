// ============================================================
// MEDICAL RECORD CONTROLLER - Historial clínico
// ============================================================

import prisma from '../config/database.js';
import { AppError } from '../middlewares/errorHandler.js';
import { successResponse, createdResponse, paginatedResponse, parsePagination } from '../utils/response.utils.js';

const MR_INCLUDE = {
  pet: { select: { id: true, name: true, species: true } },
  veterinarian: { select: { id: true, firstName: true, lastName: true } },
  vaccines: true,
  medications: true,
};

/**
 * GET /medical-records?petId=xxx
 */
export const getMedicalRecords = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const { petId, veterinarianId } = req.query;

    const where = {
      ...(petId && { petId }),
      ...(veterinarianId && { veterinarianId }),
    };

    const [records, total] = await Promise.all([
      prisma.medicalRecord.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: 'desc' },
        include: MR_INCLUDE,
      }),
      prisma.medicalRecord.count({ where }),
    ]);

    return paginatedResponse(res, records, total, page, limit);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /medical-records/:id
 */
export const getMedicalRecordById = async (req, res, next) => {
  try {
    const record = await prisma.medicalRecord.findUnique({
      where: { id: req.params.id },
      include: MR_INCLUDE,
    });
    if (!record) throw new AppError('Historial no encontrado', 404);
    return successResponse(res, record);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /medical-records
 */
export const createMedicalRecord = async (req, res, next) => {
  try {
    const {
      petId, veterinarianId, diagnosis, treatment, observations,
      weight, temperature, vaccines, medications,
    } = req.body;

    const record = await prisma.medicalRecord.create({
      data: {
        petId,
        veterinarianId,
        diagnosis,
        treatment,
        observations,
        weight: weight ? parseFloat(weight) : null,
        temperature: temperature ? parseFloat(temperature) : null,
        // Crear vacunas y medicamentos anidados si se proporcionan
        vaccines: vaccines?.length
          ? { create: vaccines.map((v) => ({ ...v, applicationDate: new Date(v.applicationDate), nextDueDate: v.nextDueDate ? new Date(v.nextDueDate) : null })) }
          : undefined,
        medications: medications?.length
          ? { create: medications.map((m) => ({ ...m, startDate: new Date(m.startDate), endDate: m.endDate ? new Date(m.endDate) : null })) }
          : undefined,
      },
      include: MR_INCLUDE,
    });

    // Actualizar peso de la mascota si se proporcionó
    if (weight) {
      await prisma.pet.update({ where: { id: petId }, data: { weight: parseFloat(weight) } });
    }

    return createdResponse(res, record, 'Historial creado');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /medical-records/:id
 */
export const updateMedicalRecord = async (req, res, next) => {
  try {
    const { diagnosis, treatment, observations, weight, temperature } = req.body;

    const record = await prisma.medicalRecord.update({
      where: { id: req.params.id },
      data: {
        diagnosis, treatment, observations,
        weight: weight !== undefined ? parseFloat(weight) : undefined,
        temperature: temperature !== undefined ? parseFloat(temperature) : undefined,
      },
      include: MR_INCLUDE,
    });

    return successResponse(res, record, 'Historial actualizado');
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /medical-records/:id
 */
export const deleteMedicalRecord = async (req, res, next) => {
  try {
    await prisma.medicalRecord.delete({ where: { id: req.params.id } });
    return successResponse(res, null, 'Historial eliminado');
  } catch (error) {
    next(error);
  }
};

// ---- VACUNAS ----

export const addVaccine = async (req, res, next) => {
  try {
    const { name, brand, dose, applicationDate, nextDueDate, lot, notes } = req.body;

    const vaccine = await prisma.vaccine.create({
      data: {
        medicalRecordId: req.params.recordId,
        name, brand, dose, lot, notes,
        applicationDate: new Date(applicationDate),
        nextDueDate: nextDueDate ? new Date(nextDueDate) : null,
      },
    });

    return createdResponse(res, vaccine, 'Vacuna registrada');
  } catch (error) {
    next(error);
  }
};

export const deleteVaccine = async (req, res, next) => {
  try {
    await prisma.vaccine.delete({ where: { id: req.params.vaccineId } });
    return successResponse(res, null, 'Vacuna eliminada');
  } catch (error) {
    next(error);
  }
};

// ---- MEDICAMENTOS ----

export const addMedication = async (req, res, next) => {
  try {
    const { name, dose, frequency, duration, startDate, endDate, notes } = req.body;

    const medication = await prisma.medication.create({
      data: {
        medicalRecordId: req.params.recordId,
        name, dose, frequency, duration, notes,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
      },
    });

    return createdResponse(res, medication, 'Medicamento registrado');
  } catch (error) {
    next(error);
  }
};

export const deleteMedication = async (req, res, next) => {
  try {
    await prisma.medication.delete({ where: { id: req.params.medicationId } });
    return successResponse(res, null, 'Medicamento eliminado');
  } catch (error) {
    next(error);
  }
};
