import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { appointmentValidator } from '../validators/entities.validators.js';
import {
  getAppointments, getAppointmentById, getTodayAppointments,
  createAppointment, updateAppointment, updateAppointmentStatus, deleteAppointment,
} from '../controllers/appointment.controller.js';

const router = Router();
router.use(authenticate);

router.get('/', getAppointments);
router.get('/today', getTodayAppointments);
router.get('/:id', getAppointmentById);
router.post('/', appointmentValidator, validate, createAppointment);
router.put('/:id', validate, updateAppointment);
router.patch('/:id/status', updateAppointmentStatus);
router.delete('/:id', deleteAppointment);

export default router;
