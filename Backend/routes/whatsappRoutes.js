import express from 'express';
import {
  getStatus,
  initializeBot,
  disconnectBot,
  sendTest,
} from '../controllers/whatsappController.js';

const router = express.Router();

router.get('/status', getStatus);
router.post('/initialize', initializeBot);
router.post('/disconnect', disconnectBot);
router.post('/send-test', sendTest);

export default router;
