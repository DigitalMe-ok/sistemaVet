// ============================================================
// AUTH MIDDLEWARE - Verificación de JWT y roles
// ============================================================

import jwt from 'jsonwebtoken';
import prisma from '../config/database.js';
import { AppError } from './errorHandler.js';

/**
 * Verifica que el token JWT sea válido e inyecta el usuario en req
 */
export const authenticate = async (req, res, next) => {
  try {
    // Extraer token del header Authorization: Bearer <token>
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('No autorizado: token requerido', 401);
    }

    const token = authHeader.split(' ')[1];

    // Verificar y decodificar
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Buscar usuario activo en DB
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      throw new AppError('No autorizado: usuario no encontrado o inactivo', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Autoriza acceso solo a los roles especificados
 * Uso: authorize('ADMIN', 'VETERINARIO')
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('No autenticado', 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Acceso denegado: se requiere rol ${roles.join(' o ')}`,
          403
        )
      );
    }
    next();
  };
};
