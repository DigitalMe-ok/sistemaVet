// ============================================================
// OWNER VALIDATORS
// ============================================================

import { body, param } from 'express-validator';

export const ownerValidator = [
  body('firstName').trim().notEmpty().withMessage('Nombre requerido'),
  body('lastName').trim().notEmpty().withMessage('Apellido requerido'),
  body('phone')
    .trim()
    .notEmpty().withMessage('Teléfono requerido')
    .matches(/^[\d\s\+\-\(\)]{7,20}$/).withMessage('Teléfono inválido'),
  body('email')
    .optional({ nullable: true, checkFalsy: true })
    .isEmail().withMessage('Email inválido')
    .normalizeEmail(),
  body('address').optional().trim(),
  body('city').optional().trim(),
];

// ============================================================
// PET VALIDATORS
// ============================================================

export const petValidator = [
  body('name').trim().notEmpty().withMessage('Nombre requerido'),
  body('species')
    .optional()
    .isIn(['PERRO', 'GATO', 'AVE', 'REPTIL', 'CONEJO', 'HAMSTER', 'OTRO'])
    .withMessage('Especie inválida'),
  body('breed').optional().trim(),
  body('age')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 0, max: 50 }).withMessage('Edad inválida'),
  body('weight')
    .optional({ nullable: true, checkFalsy: true })
    .isFloat({ min: 0 }).withMessage('Peso inválido'),
  body('ownerId').notEmpty().withMessage('Dueño requerido').isUUID(),
];

// ============================================================
// APPOINTMENT VALIDATORS
// ============================================================

export const appointmentValidator = [
  body('date').isISO8601().withMessage('Fecha inválida'),
  body('reason').trim().notEmpty().withMessage('Motivo requerido'),
  body('petId').notEmpty().withMessage('Mascota requerida').isUUID(),
  body('veterinarianId').notEmpty().withMessage('Veterinario requerido').isUUID(),
  body('duration')
    .optional()
    .isInt({ min: 15, max: 240 }).withMessage('Duración inválida (15-240 min)'),
  body('status')
    .optional()
    .isIn(['PENDIENTE', 'CONFIRMADO', 'COMPLETADO', 'CANCELADO'])
    .withMessage('Estado inválido'),
];

// ============================================================
// MEDICAL RECORD VALIDATORS
// ============================================================

export const medicalRecordValidator = [
  body('petId').notEmpty().withMessage('Mascota requerida').isUUID(),
  body('veterinarianId').notEmpty().withMessage('Veterinario requerido').isUUID(),
  body('diagnosis').optional().trim(),
  body('treatment').optional().trim(),
  body('weight')
    .optional({ nullable: true, checkFalsy: true })
    .isFloat({ min: 0 }),
  body('temperature')
    .optional({ nullable: true, checkFalsy: true })
    .isFloat({ min: 35, max: 43 }).withMessage('Temperatura inválida'),
];

// ============================================================
// REMINDER VALIDATORS
// ============================================================

export const reminderValidator = [
  body('title').trim().notEmpty().withMessage('Título requerido'),
  body('type')
    .isIn(['VACUNA', 'CONTROL', 'TURNO', 'MEDICAMENTO', 'DESPARASITACION'])
    .withMessage('Tipo inválido'),
  body('dueDate').isISO8601().withMessage('Fecha inválida'),
  body('petId').notEmpty().withMessage('Mascota requerida').isUUID(),
];
