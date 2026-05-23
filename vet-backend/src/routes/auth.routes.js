// ============================================================
// AUTH ROUTES
// ============================================================

import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  registerValidator, loginValidator,
  forgotPasswordValidator, resetPasswordValidator,
} from '../validators/auth.validators.js';
import {
  register, login, refresh, logout,
  forgotPassword, resetPassword, getMe,
} from '../controllers/auth.controller.js';

const router = Router();

router.post('/register', registerValidator, validate, register);
router.post('/login', loginValidator, validate, login);
router.post('/refresh', refresh);
router.post('/logout', authenticate, logout);
router.post('/forgot-password', forgotPasswordValidator, validate, forgotPassword);
router.post('/reset-password', resetPasswordValidator, validate, resetPassword);
router.get('/me', authenticate, getMe);

export default router;
