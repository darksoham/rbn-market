import { Router } from 'express';
import * as adminController from '../controllers/admin.controller.js';
import { adminAuthMiddleware } from '../middleware/auth.js';

const router = Router();

// Admin Routes
router.get('/dashboard', adminAuthMiddleware, adminController.getDashboard);
router.get('/users', adminAuthMiddleware, adminController.getAllUsers);
router.get('/users/:userId', adminAuthMiddleware, adminController.getUserDetails);
router.put('/users/:userId/status', adminAuthMiddleware, adminController.updateUserStatus);

// E-Pin Management
router.post('/epins/create', adminAuthMiddleware, adminController.createEPins);
router.get('/epin-requests', adminAuthMiddleware, adminController.getEPinRequests);
router.post('/epin-requests/:requestId/approve', adminAuthMiddleware, adminController.approveEPinRequest);
router.post('/epin-requests/:requestId/reject', adminAuthMiddleware, adminController.rejectEPinRequest);

// Reports
router.get('/reports/daily-joins', adminAuthMiddleware, adminController.getDailyJoinsReport);
router.get('/reports/income', adminAuthMiddleware, adminController.getIncomeReport);
router.get('/reports/user-activity', adminAuthMiddleware, adminController.getUserActivityReport);

// Notifications
router.get('/notifications', adminAuthMiddleware, adminController.getNotifications);
router.post('/notifications/send', adminAuthMiddleware, adminController.sendNotification);

export default router;
