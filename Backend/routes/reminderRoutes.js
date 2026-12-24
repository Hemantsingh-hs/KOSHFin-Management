import express from 'express';
import {
  getReminders,
  createReminder,
  updateReminderSchedule,
  sendWhatsAppReminder,
  sendBulkWhatsApp,
  triggerSchedulerCheck,
  markRentPaid,
  deleteReminder,
} from '../controllers/reminderController.js';

const router = express.Router();

router.route('/').get(getReminders).post(createReminder);
router.post('/send-bulk-whatsapp', sendBulkWhatsApp);
router.post('/trigger-scheduler', triggerSchedulerCheck);

router.route('/:id/schedule').put(updateReminderSchedule);
router.route('/:id/send-whatsapp').post(sendWhatsAppReminder);
router.route('/:id/pay').put(markRentPaid);
router.route('/:id').delete(deleteReminder);

export default router;
