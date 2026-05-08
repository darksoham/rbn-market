import { Router } from 'express';
import * as walletController from '../controllers/wallet.controller.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// Wallet Routes
router.get('/balance', authMiddleware, walletController.getBalance);
router.get('/transactions', authMiddleware, walletController.getTransactions);
router.get('/income-breakdown', authMiddleware, walletController.getIncomeBreakdown);
router.get('/monthly-report', authMiddleware, walletController.getMonthlyReport);

export default router;
