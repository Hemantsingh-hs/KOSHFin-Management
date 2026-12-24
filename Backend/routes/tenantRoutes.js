import express from 'express';
import { getTenants, createTenant, updateTenant, deleteTenant } from '../controllers/tenantController.js';

const router = express.Router();

router.route('/').get(getTenants).post(createTenant);
router.route('/:id').put(updateTenant).delete(deleteTenant);

export default router;
