// ============================================================
// VALIDATION MIDDLEWARE - express-validator
// ============================================================

import { validationResult } from 'express-validator';
import { AppError } from './errorHandler.js';

/**
 * Ejecuta después de los validators de express-validator.
 * Si hay errores, responde con 422 y el listado de errores.
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    throw new AppError('Datos inválidos', 422, formattedErrors);
  }
  next();
};
