// ============================================================
// EMAIL SERVICE - Nodemailer
// Preparado para transaccionales, recordatorios y recuperación
// ============================================================

import nodemailer from 'nodemailer';
import logger from '../config/logger.js';

// Crear transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

/**
 * Envía un email genérico
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'VetSaaS <noreply@vetsaas.com>',
      to,
      subject,
      html,
      text,
    });
    logger.info(`Email enviado a ${to}: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error('Error enviando email', { error, to, subject });
    throw error;
  }
};

/**
 * Email de recuperación de contraseña
 */
export const sendPasswordResetEmail = async (email, resetToken, firstName) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">🐾 VetSaaS - Recuperación de contraseña</h2>
      <p>Hola <strong>${firstName}</strong>,</p>
      <p>Recibimos una solicitud para restablecer tu contraseña.</p>
      <p>Haz clic en el siguiente botón para continuar:</p>
      <a href="${resetUrl}" 
         style="display:inline-block; background:#2563eb; color:white; padding:12px 24px; 
                border-radius:6px; text-decoration:none; margin: 16px 0;">
        Restablecer contraseña
      </a>
      <p style="color: #6b7280; font-size: 14px;">
        Este link expira en <strong>1 hora</strong>.<br>
        Si no solicitaste este cambio, ignorá este email.
      </p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: '🔐 VetSaaS - Restablece tu contraseña',
    html,
    text: `Restablece tu contraseña en: ${resetUrl}`,
  });
};

/**
 * Email de recordatorio de turno
 */
export const sendAppointmentReminderEmail = async (ownerEmail, data) => {
  const { ownerName, petName, date, time, vetName } = data;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">🐾 Recordatorio de Turno</h2>
      <p>Hola <strong>${ownerName}</strong>,</p>
      <p>Te recordamos que tenés un turno programado:</p>
      <div style="background:#f3f4f6; padding:16px; border-radius:8px; margin:16px 0;">
        <p><strong>🐶 Mascota:</strong> ${petName}</p>
        <p><strong>📅 Fecha:</strong> ${date}</p>
        <p><strong>🕐 Hora:</strong> ${time}</p>
        <p><strong>👨‍⚕️ Veterinario:</strong> ${vetName}</p>
      </div>
      <p style="color: #6b7280; font-size: 14px;">
        Si necesitás cancelar o reprogramar, contactanos con anticipación.
      </p>
    </div>
  `;

  return sendEmail({
    to: ownerEmail,
    subject: `🐾 Recordatorio: Turno de ${petName} mañana`,
    html,
  });
};

// ============================================================
// WHATSAPP SERVICE (preparado para Twilio / Meta API)
// ============================================================
export const whatsappService = {
  /**
   * Enviar mensaje de WhatsApp
   * TODO: Implementar con Twilio o Meta Cloud API
   */
  sendMessage: async (phone, message) => {
    logger.info(`[WhatsApp MOCK] → ${phone}: ${message}`);
    // Implementar:
    // const client = twilio(TWILIO_SID, TWILIO_TOKEN);
    // await client.messages.create({ from: 'whatsapp:+...', to: `whatsapp:${phone}`, body: message });
  },
};
