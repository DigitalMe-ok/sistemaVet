// ============================================================
// USER ROUTES
// ============================================================

import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { registerValidator } from '../validators/auth.validators.js';
import {
  getUsers, getUserById, createUser, updateUser,
  changePassword, deleteUser,
} from '../controllers/user.controller.js';

const router = Router();

// Todos los endpoints requieren auth
router.use(authenticate);

router.get('/', authorize('ADMIN'), getUsers);
router.get('/:id', getUserById);
router.post('/', authorize('ADMIN'), registerValidator, validate, createUser);
router.put('/:id', authorize('ADMIN'), updateUser);
router.patch('/:id/password', changePassword);
router.delete('/:id', authorize('ADMIN'), deleteUser);

export default router;
