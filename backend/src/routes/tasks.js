import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getTasks, getTaskById, getUserSubmissions, getTaskStats } from '../controllers/tasksController.js';

const router = express.Router();

router.get('/', getTasks);
router.get('/user/submissions', authMiddleware, getUserSubmissions);
router.get('/user/stats', authMiddleware, getTaskStats);
router.get('/:id', authMiddleware, getTaskById);

export default router;
