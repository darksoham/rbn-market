import { Router } from 'express';
import * as treeController from '../controllers/tree.controller.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// Tree Routes
router.get('/binary', authMiddleware, treeController.getBinaryTree);
router.get('/members', authMiddleware, treeController.getTeamMembers);
router.get('/downline/:userId', authMiddleware, treeController.getDownline);
router.get('/statistics', authMiddleware, treeController.getTreeStatistics);
router.get('/positions/:sponsorId', treeController.getAvailablePositions);

export default router;
