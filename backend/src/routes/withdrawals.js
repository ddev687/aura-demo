import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { requestWithdrawal, getWithdrawals, getTransactionHistory } from '../controllers/withdrawalController.js';

const router = express.Router();

router.post('/request', authMiddleware, requestWithdrawal);
router.get('/', authMiddleware, getWithdrawals);
router.get('/history/transactions', authMiddleware, getTransactionHistory);

export default router;
