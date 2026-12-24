import express from 'express';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  createNotification,
} from '../controllers/notificationController.js';

const router = express.Router();

router.route('/').get(getNotifications).post(createNotification);
router.put('/read-all', markAllNotificationsRead);
router.put('/:id/read', markNotificationRead);

export default router;
