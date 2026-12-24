import Notification from '../models/Notification.js';
import { buildIdFilter } from '../utils/filterHelper.js';

// @desc    Get all notifications
// @route   GET /api/notifications
export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 });
    res.json({ success: true, count: notifications.length, data: notifications });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
export const markNotificationRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const updated = await Notification.findOneAndUpdate(filter, { read: true }, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
export const markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ read: false }, { read: true });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new notification
// @route   POST /api/notifications
export const createNotification = async (req, res, next) => {
  try {
    const lastNotif = await Notification.findOne().sort({ id: -1 });
    const nextId = (lastNotif?.id || 0) + 1;

    const notif = await Notification.create({
      ...req.body,
      id: req.body.id || nextId,
    });
    res.status(201).json({ success: true, data: notif });
  } catch (error) {
    next(error);
  }
};
