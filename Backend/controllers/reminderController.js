import mongoose from 'mongoose';
import Reminder from '../models/Reminder.js';
import Transaction from '../models/Transaction.js';
import Tenant from '../models/Tenant.js';
import Notification from '../models/Notification.js';
import {
  generateReminderMessage,
  generateWhatsAppLink,
  formatWhatsAppPhone,
} from '../services/whatsappService.js';
import {
  sendReminderWhatsAppById,
  sendBulkRemindersWhatsApp,
  processDueReminders,
} from '../services/whatsappScheduler.js';

// Robust ID filter helper that supports both numeric custom IDs (e.g. 1, 2) and Mongo ObjectIds
export const buildIdFilter = (id) => {
  if (id && mongoose.Types.ObjectId.isValid(id) && id.toString().length === 24) {
    return { _id: id };
  }
  return { id: Number(id) };
};

// Helper to build local YYYY-MM-DD date string (avoids UTC drift)
const formatLocalDate = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Helper to sync updated phone number to the linked Tenant record
const syncPhoneToTenant = async ({ tenantId, tenantName, room, property, phone }) => {
  if (phone === undefined || phone === null || !String(phone).trim()) return null;
  const trimmedPhone = String(phone).trim();

  let tenantFilter = null;
  if (tenantId !== undefined && tenantId !== null && tenantId !== '') {
    tenantFilter = { id: Number(tenantId) };
  } else if (tenantName) {
    tenantFilter = {
      name: tenantName,
      ...(room ? { room: String(room) } : {}),
      ...(property ? { property } : {}),
    };
  }

  if (!tenantFilter) return null;

  let updatedTenant = await Tenant.findOneAndUpdate(
    tenantFilter,
    { phone: trimmedPhone },
    { new: true }
  );

  // Fallback by name if tenantId didn't match an existing record
  if (!updatedTenant && tenantId && tenantName) {
    updatedTenant = await Tenant.findOneAndUpdate(
      { name: tenantName },
      { phone: trimmedPhone },
      { new: true }
    );
  }

  return updatedTenant;
};

// Helper to calculate Date object from scheduledDate and scheduledTime
const computeScheduledDateTime = (dateStr, timeStr) => {
  if (!dateStr) return null;
  const time = timeStr && timeStr.trim() ? timeStr.trim() : '09:00';
  const combined = `${dateStr}T${time.length === 5 ? time + ':00' : time}`;
  const d = new Date(combined);
  return isNaN(d.getTime()) ? null : d;
};

// @desc    Get all reminders (enriched with WhatsApp direct links)
// @route   GET /api/reminders
export const getReminders = async (req, res, next) => {
  try {
    const reminders = await Reminder.find().sort({ createdAt: -1 });

    const enriched = reminders.map((r) => {
      const obj = r.toObject();
      const message = generateReminderMessage({
        tenantName: r.tenantName,
        property: r.property,
        room: r.room,
        amount: r.amount,
        dueDate: r.dueDate,
        upiId: r.upiId,
        customMessage: r.customMessage,
      });

      return {
        ...obj,
        cleanPhone: formatWhatsAppPhone(r.phone),
        whatsappMessage: message,
        whatsappLink: generateWhatsAppLink(r.phone, message),
      };
    });

    res.json({ success: true, count: enriched.length, data: enriched });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new reminder with scheduled date & time
// @route   POST /api/reminders
export const createReminder = async (req, res, next) => {
  try {
    const lastRem = await Reminder.findOne().sort({ id: -1 });
    const nextId = (lastRem?.id || 0) + 1;

    let scheduledDateTime = req.body.scheduledDateTime;
    if (!scheduledDateTime && req.body.scheduledDate) {
      scheduledDateTime = computeScheduledDateTime(
        req.body.scheduledDate,
        req.body.scheduledTime
      );
    }

    const trimmedPhone = req.body.phone !== undefined ? String(req.body.phone).trim() : '';

    const reminder = await Reminder.create({
      ...req.body,
      id: req.body.id || nextId,
      ...(req.body.phone !== undefined && { phone: trimmedPhone }),
      ...(req.body.amount !== undefined && { amount: Number(req.body.amount) }),
      scheduledDate: req.body.scheduledDate || formatLocalDate(),
      scheduledDateTime,
      whatsappStatus:
        req.body.whatsappStatus ||
        (req.body.autoSend === false ? 'Pending' : scheduledDateTime ? 'Scheduled' : 'Pending'),
    });

    const updatedTenant = trimmedPhone
      ? await syncPhoneToTenant({
          tenantId: reminder.tenantId,
          tenantName: reminder.tenantName,
          room: reminder.room,
          property: reminder.property,
          phone: trimmedPhone,
        })
      : null;

    res.status(201).json({ success: true, data: reminder, tenant: updatedTenant });
  } catch (error) {
    next(error);
  }
};

// @desc    Update reminder date & time schedule or registered phone
// @route   PUT /api/reminders/:id/schedule
export const updateReminderSchedule = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const {
      scheduledDate,
      scheduledTime,
      autoSend,
      phone,
      amount,
      dueDate,
      upiId,
      customMessage,
    } = req.body;

    const trimmedPhone = phone !== undefined ? String(phone).trim() : undefined;
    const scheduledDateTime = computeScheduledDateTime(scheduledDate, scheduledTime);
    const parsedAmount =
      amount !== undefined && amount !== '' && !isNaN(Number(amount))
        ? Number(amount)
        : undefined;

    const updateFields = {
      ...(scheduledDate !== undefined && { scheduledDate }),
      ...(scheduledTime !== undefined && { scheduledTime }),
      ...(scheduledDateTime && { scheduledDateTime }),
      ...(autoSend !== undefined && { autoSend }),
      ...(trimmedPhone !== undefined && { phone: trimmedPhone }),
      ...(parsedAmount !== undefined && { amount: parsedAmount }),
      ...(dueDate !== undefined && { dueDate }),
      ...(upiId !== undefined && { upiId }),
      ...(customMessage !== undefined && { customMessage }),
      whatsappSent: false, // Reset sent flag when re-scheduled
      whatsappStatus: autoSend === false ? 'Pending' : 'Scheduled',
    };

    const updated = await Reminder.findOneAndUpdate(filter, updateFields, {
      new: true,
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Reminder not found' });
    }

    // Sync updated phone number back to the Tenant record in MongoDB
    const updatedTenant =
      trimmedPhone !== undefined && trimmedPhone !== ''
        ? await syncPhoneToTenant({
            tenantId: updated.tenantId,
            tenantName: updated.tenantName,
            room: updated.room,
            property: updated.property,
            phone: trimmedPhone,
          })
        : null;

    res.json({
      success: true,
      message: updatedTenant
        ? 'Reminder schedule and tenant phone number updated successfully'
        : 'Reminder schedule updated successfully',
      data: updated,
      tenant: updatedTenant,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send WhatsApp reminder immediately to registered number
// @route   POST /api/reminders/:id/send-whatsapp
export const sendWhatsAppReminder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await sendReminderWhatsAppById(id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

// @desc    Send Bulk WhatsApp reminders to all pending tenants
// @route   POST /api/reminders/send-bulk-whatsapp
export const sendBulkWhatsApp = async (req, res, next) => {
  try {
    const result = await sendBulkRemindersWhatsApp();
    res.json(result);
  } catch (error) {
    next(error);
  }
};

// @desc    Manually trigger automated scheduler check now
// @route   POST /api/reminders/trigger-scheduler
export const triggerSchedulerCheck = async (req, res, next) => {
  try {
    const result = await processDueReminders();
    res.json({ success: true, result });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark rent reminder as paid and log transaction
// @route   PUT /api/reminders/:id/pay
export const markRentPaid = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const paymentMethod = req.body.method || 'UPI';
    const paymentAmount = req.body.amount !== undefined ? Number(req.body.amount) : null;
    const paymentDate = req.body.date || 'Today';
    const paymentNotes = req.body.notes;

    const existingReminder = await Reminder.findOne(filter);
    if (!existingReminder) {
      return res.status(404).json({ success: false, message: 'Reminder not found' });
    }

    if (existingReminder.status === 'Paid') {
      return res.status(409).json({
        success: false,
        message: 'This rent reminder has already been marked as paid.',
      });
    }

    const finalAmount = paymentAmount !== null ? paymentAmount : Number(existingReminder.amount);
    if (!Number.isFinite(finalAmount) || finalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Payment amount must be greater than zero.',
      });
    }

    const reminder = await Reminder.findOneAndUpdate(
      { _id: existingReminder._id },
      {
        status: 'Paid',
        dueDate: 'Paid Today',
        amount: finalAmount,
      },
      { new: true }
    );

    // Automatically create a matching Income Transaction
    const lastTx = await Transaction.findOne().sort({ id: -1 });
    const nextTxId = (lastTx?.id || 0) + 1;

    const newTx = await Transaction.create({
      id: nextTxId,
      title: `Rent - ${reminder.tenantName}`,
      type: 'income',
      category: 'Rent',
      method: paymentMethod,
      amount: finalAmount,
      date: paymentDate,
      status: 'Completed',
      notes: paymentNotes || `${reminder.property || 'PG'} · Room ${reminder.room || 'General'}`,
    });

    // Update Tenant payment status to 'Paid' (prefer exact tenantId match)
    let updatedTenant = null;
    if (reminder.tenantId !== undefined && reminder.tenantId !== null) {
      updatedTenant = await Tenant.findOneAndUpdate(
        { id: reminder.tenantId },
        { status: 'Paid' },
        { new: true }
      );
    }
    if (!updatedTenant && reminder.tenantName) {
      await Tenant.findOneAndUpdate(
        { name: reminder.tenantName },
        { status: 'Paid' }
      );
    }

    // Automatically log a notification
    try {
      const lastNotif = await Notification.findOne().sort({ id: -1 });
      const nextNotifId = (lastNotif?.id || 0) + 1;
      await Notification.create({
        id: nextNotifId,
        title: 'Rent Payment Confirmed',
        message: `₹${finalAmount.toLocaleString('en-IN')} rent collected from ${reminder.tenantName} (${reminder.property || 'PG'} · Room ${reminder.room || ''}) via ${paymentMethod}.`,
        time: 'Just now',
        type: 'success',
        read: false,
      });
    } catch (notifErr) {
      console.warn('Notification log skipped:', notifErr.message);
    }

    res.json({
      success: true,
      message: 'Rent marked as paid, transaction logged, and dashboard updated',
      data: reminder,
      transaction: newTx,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete reminder
// @route   DELETE /api/reminders/:id
export const deleteReminder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const deleted = await Reminder.findOneAndDelete(filter);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Reminder not found' });
    }
    res.json({ success: true, message: 'Reminder deleted', data: deleted });
  } catch (error) {
    next(error);
  }
};
