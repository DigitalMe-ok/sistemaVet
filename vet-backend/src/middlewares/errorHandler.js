// ============================================================
// ERROR HANDLER - Manejo centralizado de errores
// ============================================================

import logger from '../config/logger.js';

/**
 * Clase para errores operacionales de la aplicación
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.status = statusCode >= 400 && statusCode < 500 ? 'fail' : 'error';
    this.isOperational = true;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Middleware para rutas no encontradas
 */
export const notFound = (req, res, next) => {
  next(new AppError(`Ruta no encontrada: ${req.originalUrl}`, 404));
};

/**
 * Handler global de errores
 */
export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || 500;

  // ---- Prisma: registro no encontrado ----
  if (err.code === 'P2025') {
    error = new AppError('Registro no encontrado', 404);
  }

  // ---- Prisma: violación de unicidad ----
  if (err.code === 'P2002') {
    const field = err.meta?.target?.join(', ') || 'campo';
    error = new AppError(`El ${field} ya está registrado`, 409);
  }

  // ---- Prisma: FK violation ----
  if (err.code === 'P2003') {
    error = new AppError('Referencia a registro inexistente', 400);
  }

  // ---- JWT expirado ----
  if (err.name === 'TokenExpiredError') {
    error = new AppError('Token expirado, vuelva a iniciar sesión', 401);
  }

  // ---- JWT inválido ----
  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Token inválido', 401);
  }

  // ---- Validation errors (express-validator) ----
  if (err.statusCode === 422) {
    error = err; // Ya viene formateado
  }

  // Log en producción solo errores no operacionales
  if (process.env.NODE_ENV === 'production' && !err.isOperational) {
    logger.error('ERROR NO OPERACIONAL', { err });
  } else if (process.env.NODE_ENV === 'development') {
    logger.error(err.message, { stack: err.stack });
  }

  res.status(error.statusCode || 500).json({
    status: error.status || 'error',
    message: error.message || 'Error interno del servidor',
    ...(error.errors && { errors: error.errors }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
