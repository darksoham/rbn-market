import { Router } from 'express';
import * as payoutController from '../controllers/payout.controller.js';
import { adminAuthMiddleware } from '../middleware/auth.js';

const router = Router();

// Payout Routes (Admin Only)
router.post('/generate-weekly', adminAuthMiddleware, payoutController.generateWeeklyPayout);
router.get('/pending', adminAuthMiddleware, payoutController.getPendingPayouts);
router.post('/mark-paid/:payoutId', adminAuthMiddleware, payoutController.markPayoutPaid);
router.post('/export-excel', adminAuthMiddleware, payoutController.exportPayoutExcel);
router.get('/history', adminAuthMiddleware, payoutController.getPayoutHistory);

export default router;
