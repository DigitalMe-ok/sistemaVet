import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { medicalRecordValidator } from '../validators/entities.validators.js';
import {
  getMedicalRecords, getMedicalRecordById, createMedicalRecord,
  updateMedicalRecord, deleteMedicalRecord,
  addVaccine, deleteVaccine, addMedication, deleteMedication,
} from '../controllers/medicalRecord.controller.js';

const router = Router();
router.use(authenticate);

router.get('/', getMedicalRecords);
router.get('/:id', getMedicalRecordById);
router.post('/', medicalRecordValidator, validate, createMedicalRecord);
router.put('/:id', validate, updateMedicalRecord);
router.delete('/:id', deleteMedicalRecord);

// Vacunas anidadas
router.post('/:recordId/vaccines', addVaccine);
router.delete('/:recordId/vaccines/:vaccineId', deleteVaccine);

// Medicamentos anidados
router.post('/:recordId/medications', addMedication);
router.delete('/:recordId/medications/:medicationId', deleteMedication);

export default router;
