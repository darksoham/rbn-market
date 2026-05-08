import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { adminAuthMiddleware } from '../middleware/auth.js';

const router = Router();

// User Auth
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// Admin Auth
router.post('/admin-login', authController.adminLogin);
router.post('/admin-2fa-setup', adminAuthMiddleware, authController.setup2FA);
router.post('/admin-2fa-verify', authController.verify2FA);
router.get('/admin-2fa-qr/:adminId', authController.get2FAQRCode);

export default router;
