import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import {
  getDashboardStats, getAppointmentsChart,
  getSpeciesDistribution, getUpcomingVaccines,
} from '../controllers/dashboard.controller.js';

const router = Router();
router.use(authenticate);

router.get('/stats', getDashboardStats);
router.get('/appointments-chart', getAppointmentsChart);
router.get('/species', getSpeciesDistribution);
router.get('/upcoming-vaccines', getUpcomingVaccines);

export default router;
