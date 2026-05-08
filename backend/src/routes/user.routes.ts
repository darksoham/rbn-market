import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// User Routes (Protected)
router.get('/profile', authMiddleware, userController.getProfile);
router.put('/profile', authMiddleware, userController.updateProfile);
router.get('/dashboard', authMiddleware, userController.getDashboard);
router.get('/team-stats', authMiddleware, userController.getTeamStats);
router.post('/bank-details', authMiddleware, userController.addBankDetails);
router.get('/bank-details', authMiddleware, userController.getBankDetails);
router.put('/bank-details', authMiddleware, userController.updateBankDetails);

export default router;
