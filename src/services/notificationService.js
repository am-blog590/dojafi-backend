import nodemailer from 'nodemailer';
import { Expo } from 'expo-server-sdk';
import { User } from '../models/index.js';
import config from '../config/index.js';

// Create Expo SDK client
const expo = new Expo({
  accessToken: config.expo.accessToken,
});

// Create Nodemailer transporter
const transporter = nodemailer.createTransport({
  host: config.email.host,
  port: config.email.port,
  secure: config.email.secure, // true for 465, false for other ports
  auth: config.email.user ? {
    user: config.email.user,
    pass: config.email.pass,
  } : undefined,
  tls: {
    rejectUnauthorized: false // For dev environments with self-signed certs
  }
});

/**
 * Send email
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} html - Email body (HTML)
 */
export const sendEmail = async (to, subject, html) => {
  try {
    const info = await transporter.sendMail({
      from: config.email.from,
      to,
      subject,
      html,
    });
    console.log(`📧 Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error(`❌ Error sending email to ${to}:`, error);
    return null;
  }
};

/**
 * Send push notification to a user
 * @param {string} userId - User ID
 * @param {string} title - Notification title
 * @param {string} body - Notification body
 * @param {object} data - Additional data to send
 */
export const sendNotification = async (userId, title, body, data = {}) => {
  try {
    const user = await User.findByPk(userId);
    
    if (!user || !user.pushToken) {
      // console.log(`No push token for user ${userId}`);
      return null;
    }

    // Check if the token is valid
    if (!Expo.isExpoPushToken(user.pushToken)) {
      console.log(`Invalid push token for user ${userId}`);
      return null;
    }

    const message = {
      to: user.pushToken,
      sound: 'default',
      title,
      body,
      data,
    };

    const chunks = expo.chunkPushNotifications([message]);
    const tickets = [];

    for (const chunk of chunks) {
      try {
        const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
        tickets.push(...ticketChunk);
      } catch (error) {
        console.error('Error sending notification chunk:', error);
      }
    }

    return tickets;
  } catch (error) {
    console.error('Error sending notification:', error);
    return null;
  }
};

/**
 * Send medication reminder notification (Push + Email)
 * @param {string} userId - User ID
 * @param {string} medicationName - Name of the medication
 * @param {string} dosage - Dosage information
 * @param {string} reminderId - Reminder ID
 */
export const sendMedicationReminder = async (userId, medicationName, dosage, reminderId) => {
  const user = await User.findByPk(userId);
  if (!user) return;

  const title = '💊 Rappel de médicament';
  const body = `Il est temps de prendre ${medicationName} (${dosage})`;
  const data = {
    type: 'medication_reminder',
    reminderId,
  };

  const results = {};

  // 1. Send Push Notification
  if (user.pushToken) {
    results.push = await sendNotification(userId, title, body, data);
  }

  // 2. Send Email
  if (user.email) {
    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #4F46E5;">${title}</h2>
        <p style="font-size: 16px;">Bonjour ${user.firstName},</p>
        <p style="font-size: 18px; font-weight: bold;">${body}</p>
        <p style="color: #666; font-size: 14px; margin-top: 20px;">
          Prenez soin de vous,<br>
          L'équipe Dojafi
        </p>
      </div>
    `;
    results.email = await sendEmail(user.email, title, html);
  }

  return results;
};

/**
 * Send batch notifications to multiple users
 * @param {Array} notifications - Array of { userId, title, body, data }
 */
export const sendBatchNotifications = async (notifications) => {
  const results = [];

  for (const notification of notifications) {
    const result = await sendNotification(
      notification.userId,
      notification.title,
      notification.body,
      notification.data
    );
    results.push(result);
  }

  return results;
};

export default {
  sendNotification,
  sendEmail,
  sendMedicationReminder,
  sendBatchNotifications,
};
