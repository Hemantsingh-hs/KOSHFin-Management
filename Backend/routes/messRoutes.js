import express from 'express';
import { getMessMenu, updateMessMenu, updateAttendance } from '../controllers/messController.js';

const router = express.Router();

router.get('/', getMessMenu);
router.put('/menu', updateMessMenu);
router.put('/attendance', updateAttendance);

export default router;
