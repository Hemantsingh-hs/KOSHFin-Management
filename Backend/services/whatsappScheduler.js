import mongoose from 'mongoose';
import Reminder from '../models/Reminder.js';
import Notification from '../models/Notification.js';
import {
  generateReminderMessage,
  dispatchWhatsAppMessage,
  generateWhatsAppLink,
  formatWhatsAppPhone,
} from './whatsappService.js';

let schedulerInterval = null;

const buildIdFilter = (id) => {
  if (id && mongoose.Types.ObjectId.isValid(id) && id.toString().length === 24) {
    return { _id: id };
  }
  return { id: Number(id) };
};

/**
 * Checks for due reminders and dispatches automated WhatsApp messages
 */
export const processDueReminders = async () => {
  try {
    const now = new Date();
    const localToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    // Query pending reminders where scheduledDateTime has arrived and not yet sent
    const dueReminders = await Reminder.find({
      autoSend: true,
      whatsappSent: false,
      status: { $in: ['Pending', 'Overdue'] },
      $or: [
        { scheduledDateTime: { $lte: now } },
        // Fallback: If scheduledDate matches today (local time) and no specific future time was set
        {
          scheduledDate: { $lte: localToday },
          scheduledDateTime: { $exists: false },
        },
      ],
    });

    if (!dueReminders || dueReminders.length === 0) {
      return { processed: 0 };
    }

    console.log(`⏰ [SCHEDULER TICK] Found ${dueReminders.length} reminder(s) due for automated WhatsApp delivery.`);

    for (const reminder of dueReminders) {
      if (!reminder.phone) {
        console.warn(`⚠️ Skipped reminder #${reminder.id || reminder._id} for ${reminder.tenantName}: Missing registered phone number.`);
        continue;
      }

      const message = generateReminderMessage({
        tenantName: reminder.tenantName,
        property: reminder.property,
        room: reminder.room,
        amount: reminder.amount,
        dueDate: reminder.dueDate,
        upiId: reminder.upiId || 'koshfin@okhdfcbank',
        customMessage: reminder.customMessage,
      });

      // Dispatch
      await dispatchWhatsAppMessage({
        phone: reminder.phone,
        tenantName: reminder.tenantName,
        message,
      });

      const nowFormatted = new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });

      // Update reminder record
      reminder.whatsappSent = true;
      reminder.whatsappStatus = 'Sent';
      reminder.lastSent = `${nowFormatted} via Automated WhatsApp`;
      await reminder.save();

      // Create matching in-app notification
      const lastNotif = await Notification.findOne().sort({ id: -1 });
      const nextNotifId = (lastNotif?.id || 0) + 1;

      await Notification.create({
        id: nextNotifId,
        title: 'Automated WhatsApp Sent',
        message: `Dispatched rent reminder of ₹${reminder.amount.toLocaleString('en-IN')} to registered number ${reminder.phone} (${reminder.tenantName}).`,
        type: 'success',
        time: 'Just now',
        read: false,
      });
    }

    return { processed: dueReminders.length };
  } catch (err) {
    console.error('❌ Error processing scheduled WhatsApp reminders:', err.message);
    return { error: err.message };
  }
};

/**
 * Sends a WhatsApp reminder to a specific reminder by ID
 */
export const sendReminderWhatsAppById = async (reminderId) => {
  const filter = buildIdFilter(reminderId);
  const reminder = await Reminder.findOne(filter);
  if (!reminder) {
    throw new Error('Reminder not found');
  }

  if (!reminder.phone) {
    throw new Error('Tenant does not have a registered phone number');
  }

  const message = generateReminderMessage({
    tenantName: reminder.tenantName,
    property: reminder.property,
    room: reminder.room,
    amount: reminder.amount,
    dueDate: reminder.dueDate,
    upiId: reminder.upiId || 'koshfin@okhdfcbank',
    customMessage: reminder.customMessage,
  });

  const result = await dispatchWhatsAppMessage({
    phone: reminder.phone,
    tenantName: reminder.tenantName,
    message,
  });

  const nowFormatted = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  reminder.whatsappSent = true;
  reminder.whatsappStatus = 'Sent';
  reminder.lastSent = `${nowFormatted} via WhatsApp`;
  await reminder.save();

  // Create notification
  const lastNotif = await Notification.findOne().sort({ id: -1 });
  const nextNotifId = (lastNotif?.id || 0) + 1;

  await Notification.create({
    id: nextNotifId,
    title: 'WhatsApp Reminder Sent',
    message: `Dispatched rent reminder of ₹${reminder.amount.toLocaleString('en-IN')} to ${reminder.phone} (${reminder.tenantName}).`,
    type: 'success',
    time: 'Just now',
    read: false,
  });

  return {
    success: true,
    reminder,
    message,
    phone: reminder.phone,
    cleanPhone: formatWhatsAppPhone(reminder.phone),
    directLink: generateWhatsAppLink(reminder.phone, message),
    dispatchResult: result,
  };
};

/**
 * Sends bulk WhatsApp reminders to all pending & overdue tenants with registered numbers
 */
export const sendBulkRemindersWhatsApp = async () => {
  const pendingReminders = await Reminder.find({
    status: { $in: ['Pending', 'Overdue'] },
    phone: { $exists: true, $ne: '' },
  });

  const results = [];
  const nowFormatted = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  for (const rem of pendingReminders) {
    const message = generateReminderMessage({
      tenantName: rem.tenantName,
      property: rem.property,
      room: rem.room,
      amount: rem.amount,
      dueDate: rem.dueDate,
      upiId: rem.upiId || 'koshfin@okhdfcbank',
      customMessage: rem.customMessage,
    });

    await dispatchWhatsAppMessage({
      phone: rem.phone,
      tenantName: rem.tenantName,
      message,
    });

    rem.whatsappSent = true;
    rem.whatsappStatus = 'Sent';
    rem.lastSent = `${nowFormatted} via Bulk WhatsApp`;
    await rem.save();

    results.push({
      id: rem.id,
      tenantName: rem.tenantName,
      phone: rem.phone,
      directLink: generateWhatsAppLink(rem.phone, message),
    });
  }

  // Record notification
  const lastNotif = await Notification.findOne().sort({ id: -1 });
  const nextNotifId = (lastNotif?.id || 0) + 1;
  await Notification.create({
    id: nextNotifId,
    title: 'Bulk WhatsApp Reminders Dispatched',
    message: `Automated WhatsApp rent reminders sent to ${results.length} registered tenants.`,
    type: 'success',
    time: 'Just now',
    read: false,
  });

  return { success: true, count: results.length, recipients: results };
};

/**
 * Starts the automated WhatsApp scheduler background job
 */
export const startWhatsAppScheduler = (intervalMs = 30000) => {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
  }

  console.log(`⏱️ Automated WhatsApp Scheduler initialized (Polling every ${intervalMs / 1000}s)`);

  // Initial immediate check
  processDueReminders();

  // Periodic runner
  schedulerInterval = setInterval(() => {
    processDueReminders();
  }, intervalMs);

  return schedulerInterval;
};

/**
 * Stops the automated WhatsApp scheduler
 */
export const stopWhatsAppScheduler = () => {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log('🛑 Automated WhatsApp Scheduler stopped');
  }
};
