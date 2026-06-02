import pool from '../config/database.js';
import { createPayoutIntent } from '../utils/stripe.js';

const MIN_WITHDRAWAL = parseInt(process.env.MIN_WITHDRAWAL || 5000, 10);

export const requestWithdrawal = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount < MIN_WITHDRAWAL) {
      return res.status(400).json({
        error: `Minimum withdrawal amount is $${(MIN_WITHDRAWAL / 100).toFixed(2)}`,
      });
    }

    // Get user's wallet balance
    const userResult = await pool.query('SELECT wallet_balance FROM users WHERE id = $1', [req.userId]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { wallet_balance } = userResult.rows[0];

    if (wallet_balance < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    // Create Stripe payment intent
    const paymentIntent = await createPayoutIntent(amount, req.userId);

    // Record withdrawal
    const withdrawalResult = await pool.query(
      `INSERT INTO withdrawals (user_id, amount, status, payment_method, stripe_payment_intent_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, amount, status, created_at`,
      [req.userId, amount, 'completed', 'stripe', paymentIntent.id]
    );

    // Deduct from wallet
    await pool.query(
      'UPDATE users SET wallet_balance = wallet_balance - $1 WHERE id = $2',
      [amount, req.userId]
    );

    // Record transaction
    await pool.query(
      'INSERT INTO transactions (user_id, amount, type, description) VALUES ($1, $2, $3, $4)',
      [req.userId, -amount, 'withdrawal', `Withdrawal: ${withdrawalResult.rows[0].id}`]
    );

    res.json({
      message: 'Withdrawal processed successfully',
      withdrawal: withdrawalResult.rows[0],
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error('Withdrawal error:', error);
    res.status(500).json({ error: 'Withdrawal failed' });
  }
};

export const getWithdrawals = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, amount, status, created_at
       FROM withdrawals
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.userId]
    );

    res.json({
      withdrawals: result.rows,
      minWithdrawalAmount: MIN_WITHDRAWAL,
    });
  } catch (error) {
    console.error('Get withdrawals error:', error);
    res.status(500).json({ error: 'Failed to fetch withdrawals' });
  }
};

export const getTransactionHistory = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, amount, type, description, created_at
       FROM transactions
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 100`,
      [req.userId]
    );

    res.json({ transactions: result.rows });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
};
