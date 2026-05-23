// ============================================================
// AUTH CONTROLLER - Login, Register, Refresh, Reset
// ============================================================

import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import prisma from '../config/database.js';
import { AppError } from '../middlewares/errorHandler.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.utils.js';
import { successResponse, createdResponse } from '../utils/response.utils.js';
import { sendPasswordResetEmail } from '../services/email.service.js';
import logger from '../config/logger.js';

/**
 * POST /auth/register
 */
export const register = async (req, res, next) => {
  try {
    const { email, password, firstName, lastName, phone, role } = req.body;

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) throw new AppError('El email ya está registrado', 409);

    const hashedPassword = await bcrypt.hash(
      password,
      parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12
    );

    const user = await prisma.user.create({
      data: { email, password: hashedPassword, firstName, lastName, phone, role: role || 'RECEPCIONISTA' },
      select: { id: true, email: true, firstName: true, lastName: true, role: true, createdAt: true },
    });

    const accessToken = generateAccessToken(user.id, user.role);
    const refreshToken = generateRefreshToken(user.id);

    await prisma.user.update({ where: { id: user.id }, data: { refreshToken } });

    logger.info(`Nuevo usuario registrado: ${email}`);
    return createdResponse(res, { user, accessToken, refreshToken }, 'Usuario registrado');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /auth/login
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) throw new AppError('Credenciales inválidas', 401);

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) throw new AppError('Credenciales inválidas', 401);

    const accessToken = generateAccessToken(user.id, user.role);
    const refreshToken = generateRefreshToken(user.id);

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken, lastLogin: new Date() },
    });

    const userData = {
      id: user.id, email: user.email,
      firstName: user.firstName, lastName: user.lastName,
      role: user.role, avatar: user.avatar,
    };

    logger.info(`Login exitoso: ${email}`);
    return successResponse(res, { user: userData, accessToken, refreshToken }, 'Login exitoso');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /auth/refresh
 */
export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) throw new AppError('Refresh token requerido', 401);

    const decoded = verifyRefreshToken(refreshToken);

    const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
    if (!user || user.refreshToken !== refreshToken || !user.isActive) {
      throw new AppError('Refresh token inválido', 401);
    }

    const newAccessToken = generateAccessToken(user.id, user.role);
    const newRefreshToken = generateRefreshToken(user.id);

    await prisma.user.update({ where: { id: user.id }, data: { refreshToken: newRefreshToken } });

    return successResponse(
      res,
      { accessToken: newAccessToken, refreshToken: newRefreshToken },
      'Tokens renovados'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * POST /auth/logout
 */
export const logout = async (req, res, next) => {
  try {
    await prisma.user.update({
      where: { id: req.user.id },
      data: { refreshToken: null },
    });
    return successResponse(res, null, 'Sesión cerrada');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /auth/forgot-password
 */
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    // Siempre responder igual para no revelar si existe el email
    if (!user) {
      return successResponse(res, null, 'Si el email existe, recibirás instrucciones');
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: hashedToken,
        passwordResetExpires: new Date(Date.now() + 60 * 60 * 1000), // 1 hora
      },
    });

    try {
      await sendPasswordResetEmail(email, resetToken, user.firstName);
    } catch (emailError) {
      // Revertir si falla el email
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordResetToken: null, passwordResetExpires: null },
      });
      throw new AppError('Error enviando email. Intente más tarde.', 500);
    }

    return successResponse(res, null, 'Si el email existe, recibirás instrucciones');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /auth/reset-password
 */
export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: hashedToken,
        passwordResetExpires: { gt: new Date() },
      },
    });

    if (!user) throw new AppError('Token inválido o expirado', 400);

    const hashedPassword = await bcrypt.hash(
      password,
      parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12
    );

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        passwordResetToken: null,
        passwordResetExpires: null,
        refreshToken: null,
      },
    });

    return successResponse(res, null, 'Contraseña actualizada. Inicia sesión nuevamente.');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /auth/me
 */
export const getMe = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true, email: true, firstName: true, lastName: true,
        phone: true, role: true, avatar: true, lastLogin: true, createdAt: true,
      },
    });
    return successResponse(res, user);
  } catch (error) {
    next(error);
  }
};
