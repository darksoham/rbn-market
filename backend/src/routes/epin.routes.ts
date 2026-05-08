import { Router } from 'express';
import * as epinController from '../controllers/epin.controller.js';
import { authMiddleware } from '../middleware/auth.js';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });

const router = Router();

// E-Pin Routes
router.post('/request', authMiddleware, upload.single('screenshot'), epinController.requestEPins);
router.get('/my-pins', authMiddleware, epinController.getUserEPins);
router.get('/statistics', authMiddleware, epinController.getEPinStatistics);
router.post('/use', authMiddleware, epinController.useEPin);
router.get('/transfer-history', authMiddleware, epinController.getTransferHistory);

export default router;
