import React, { useState } from 'react';
import { withdrawalAPI } from '../utils/api';
import styles from './WithdrawalModal.module.css';

export const WithdrawalModal = ({ balance, onClose, onSuccess }) => {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState('input'); // input, confirmation, processing

  const minWithdrawal = 500; // $5 in cents
  const amountInCents = Math.round(parseFloat(amount || 0) * 100);
  const isValidAmount = amountInCents >= minWithdrawal && amountInCents <= balance;

  const handleWithdraw = async () => {
    if (!isValidAmount) {
      setError('Invalid amount');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await withdrawalAPI.requestWithdrawal(amountInCents);
      setStep('processing');
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Withdrawal failed');
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.close} onClick={onClose}>✕</button>

        {step === 'input' && (
          <>
            <h2>💰 Request Withdrawal</h2>
            <div className={styles.content}>
              <div className={styles.info}>
                <p>Current Balance: <strong>${(balance / 100).toFixed(2)}</strong></p>
                <p className={styles.minText}>Minimum withdrawal: $5.00</p>
              </div>

              <div className={styles.inputGroup}>
                <label>Amount to Withdraw</label>
                <div className={styles.inputWrapper}>
                  <span className={styles.currency}>$</span>
                  <input
                    type="number"
                    min="5"
                    max={balance / 100}
                    step="0.01"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setError('');
                    }}
                    placeholder="5.00"
                  />
                </div>
                {amount && (
                  <p className={styles.balance}>
                    You will receive: <strong>${(amountInCents / 100).toFixed(2)}</strong>
                  </p>
                )}
              </div>

              {error && <div className="error">{error}</div>}

              <div className={styles.actions}>
                <button
                  className={styles.cancel}
                  onClick={onClose}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  className={styles.confirm}
                  onClick={() => setStep('confirmation')}
                  disabled={!isValidAmount || loading}
                >
                  {loading ? '⏳ Processing...' : 'Continue'}
                </button>
              </div>
            </div>
          </>
        )}

        {step === 'confirmation' && (
          <>
            <h2>📋 Confirm Withdrawal</h2>
            <div className={styles.content}>
              <div className={styles.confirmBox}>
                <p className={styles.label}>Amount to Withdraw</p>
                <p className={styles.amount}>${(amountInCents / 100).toFixed(2)}</p>
                <p className={styles.note}>✓ Payment will be processed to your account</p>
              </div>

              <div className={styles.actions}>
                <button
                  className={styles.cancel}
                  onClick={() => setStep('input')}
                  disabled={loading}
                >
                  Back
                </button>
                <button
                  className={styles.confirm}
                  onClick={handleWithdraw}
                  disabled={loading}
                >
                  {loading ? '⏳ Processing...' : 'Confirm Withdrawal'}
                </button>
              </div>
            </div>
          </>
        )}

        {step === 'processing' && (
          <>
            <h2>✅ Success!</h2>
            <div className={styles.content}>
              <div className={styles.successBox}>
                <div className={styles.checkmark}>✓</div>
                <p className={styles.successText}>
                  Withdrawal request submitted!
                </p>
                <p className={styles.successSubtext}>
                  ${(amountInCents / 100).toFixed(2)} will be transferred to your account
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
