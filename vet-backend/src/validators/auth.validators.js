// ============================================================
// AUTH VALIDATORS - Validaciones con express-validator
// ============================================================

import { body } from 'express-validator';

export const registerValidator = [
  body('email')
    .isEmail().withMessage('Email inválido')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Mínimo 8 caracteres')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Debe tener mayúsculas, minúsculas y números'),
  body('firstName')
    .trim()
    .notEmpty().withMessage('Nombre requerido')
    .isLength({ max: 50 }),
  body('lastName')
    .trim()
    .notEmpty().withMessage('Apellido requerido')
    .isLength({ max: 50 }),
  body('role')
    .optional()
    .isIn(['ADMIN', 'VETERINARIO', 'RECEPCIONISTA'])
    .withMessage('Rol inválido'),
];

export const loginValidator = [
  body('email').isEmail().withMessage('Email inválido').normalizeEmail(),
  body('password').notEmpty().withMessage('Contraseña requerida'),
];

export const forgotPasswordValidator = [
  body('email').isEmail().withMessage('Email inválido').normalizeEmail(),
];

export const resetPasswordValidator = [
  body('token').notEmpty().withMessage('Token requerido'),
  body('password')
    .isLength({ min: 8 }).withMessage('Mínimo 8 caracteres')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Debe tener mayúsculas, minúsculas y números'),
];
