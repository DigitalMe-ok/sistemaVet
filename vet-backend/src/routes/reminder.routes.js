import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { reminderValidator } from '../validators/entities.validators.js';
import {
  getReminders, getOverdueReminders, getReminderById,
  createReminder, updateReminder, deleteReminder,
} from '../controllers/reminder.controller.js';

const router = Router();
router.use(authenticate);

router.get('/', getReminders);
router.get('/overdue', getOverdueReminders);
router.get('/:id', getReminderById);
router.post('/', reminderValidator, validate, createReminder);
router.put('/:id', validate, updateReminder);
router.delete('/:id', deleteReminder);

export default router;
