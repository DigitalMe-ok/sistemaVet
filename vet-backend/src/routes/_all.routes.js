// ============================================================
// OWNER ROUTES
// ============================================================

import { Router as OwnerRouter } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { ownerValidator } from '../validators/entities.validators.js';
import { getOwners, getOwnerById, createOwner, updateOwner, deleteOwner } from '../controllers/owner.controller.js';

export const ownerRoutes = OwnerRouter();
ownerRoutes.use(authenticate);
ownerRoutes.get('/', getOwners);
ownerRoutes.get('/:id', getOwnerById);
ownerRoutes.post('/', ownerValidator, validate, createOwner);
ownerRoutes.put('/:id', ownerValidator, validate, updateOwner);
ownerRoutes.delete('/:id', deleteOwner);

// ============================================================
// PET ROUTES
// ============================================================

import { Router as PetRouter } from 'express';
import { handleUpload } from '../middlewares/upload.middleware.js';
import { petValidator } from '../validators/entities.validators.js';
import { getPets, getPetById, createPet, updatePet, deletePet } from '../controllers/pet.controller.js';

export const petRoutes = PetRouter();
petRoutes.use(authenticate);
petRoutes.get('/', getPets);
petRoutes.get('/:id', getPetById);
petRoutes.post('/', handleUpload, petValidator, validate, createPet);
petRoutes.put('/:id', handleUpload, validate, updatePet);
petRoutes.delete('/:id', deletePet);

// ============================================================
// APPOINTMENT ROUTES
// ============================================================

import { Router as AppRouter } from 'express';
import { appointmentValidator } from '../validators/entities.validators.js';
import {
  getAppointments, getAppointmentById, getTodayAppointments,
  createAppointment, updateAppointment, updateAppointmentStatus, deleteAppointment,
} from '../controllers/appointment.controller.js';

export const appointmentRoutes = AppRouter();
appointmentRoutes.use(authenticate);
appointmentRoutes.get('/', getAppointments);
appointmentRoutes.get('/today', getTodayAppointments);
appointmentRoutes.get('/:id', getAppointmentById);
appointmentRoutes.post('/', appointmentValidator, validate, createAppointment);
appointmentRoutes.put('/:id', validate, updateAppointment);
appointmentRoutes.patch('/:id/status', updateAppointmentStatus);
appointmentRoutes.delete('/:id', deleteAppointment);

// ============================================================
// MEDICAL RECORD ROUTES
// ============================================================

import { Router as MRRouter } from 'express';
import { medicalRecordValidator } from '../validators/entities.validators.js';
import {
  getMedicalRecords, getMedicalRecordById, createMedicalRecord,
  updateMedicalRecord, deleteMedicalRecord,
  addVaccine, deleteVaccine, addMedication, deleteMedication,
} from '../controllers/medicalRecord.controller.js';

export const medicalRecordRoutes = MRRouter();
medicalRecordRoutes.use(authenticate);
medicalRecordRoutes.get('/', getMedicalRecords);
medicalRecordRoutes.get('/:id', getMedicalRecordById);
medicalRecordRoutes.post('/', medicalRecordValidator, validate, createMedicalRecord);
medicalRecordRoutes.put('/:id', validate, updateMedicalRecord);
medicalRecordRoutes.delete('/:id', deleteMedicalRecord);
// Vacunas
medicalRecordRoutes.post('/:recordId/vaccines', addVaccine);
medicalRecordRoutes.delete('/:recordId/vaccines/:vaccineId', deleteVaccine);
// Medicamentos
medicalRecordRoutes.post('/:recordId/medications', addMedication);
medicalRecordRoutes.delete('/:recordId/medications/:medicationId', deleteMedication);

// ============================================================
// REMINDER ROUTES
// ============================================================

import { Router as ReminderRouter } from 'express';
import { reminderValidator } from '../validators/entities.validators.js';
import {
  getReminders, getOverdueReminders, getReminderById,
  createReminder, updateReminder, deleteReminder,
} from '../controllers/reminder.controller.js';

export const reminderRoutes = ReminderRouter();
reminderRoutes.use(authenticate);
reminderRoutes.get('/', getReminders);
reminderRoutes.get('/overdue', getOverdueReminders);
reminderRoutes.get('/:id', getReminderById);
reminderRoutes.post('/', reminderValidator, validate, createReminder);
reminderRoutes.put('/:id', validate, updateReminder);
reminderRoutes.delete('/:id', deleteReminder);

// ============================================================
// DASHBOARD ROUTES
// ============================================================

import { Router as DashRouter } from 'express';
import {
  getDashboardStats, getAppointmentsChart,
  getSpeciesDistribution, getUpcomingVaccines,
} from '../controllers/dashboard.controller.js';

export const dashboardRoutes = DashRouter();
dashboardRoutes.use(authenticate);
dashboardRoutes.get('/stats', getDashboardStats);
dashboardRoutes.get('/appointments-chart', getAppointmentsChart);
dashboardRoutes.get('/species', getSpeciesDistribution);
dashboardRoutes.get('/upcoming-vaccines', getUpcomingVaccines);
