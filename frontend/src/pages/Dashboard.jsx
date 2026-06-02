import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { uploadAPI, withdrawalAPI } from '../utils/api';
import styles from './Dashboard.module.css';

export const Dashboard = () => {
  const { user, logout } = useAuth();
  const [uploads, setUploads] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('uploads');
  const [walletBalance, setWalletBalance] = useState(user?.wallet_balance || 0);

  useEffect(() => {
    if (user) {
      fetchUploads();
      fetchTransactions();
      setWalletBalance(user.wallet_balance);
    }
  }, [user]);

  const fetchUploads = async () => {
    try {
      const response = await uploadAPI.getUploads();
      setUploads(response.data.uploads);
    } catch (err) {
      setError('Failed to fetch uploads');
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await withdrawalAPI.getTransactionHistory();
      setTransactions(response.data.transactions);
    } catch (err) {
      console.error('Failed to fetch transactions');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await uploadAPI.uploadFile(formData);
      setUploads([response.data.upload, ...uploads]);
      setWalletBalance((prev) => prev + response.data.upload.earnings);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUpload = async (id) => {
    if (!confirm('Are you sure you want to delete this upload?')) return;

    try {
      const upload = uploads.find((u) => u.id === id);
      await uploadAPI.deleteUpload(id);
      setUploads(uploads.filter((u) => u.id !== id));
      if (upload) {
        setWalletBalance((prev) => prev - upload.earnings);
      }
    } catch (err) {
      setError('Failed to delete upload');
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Dashboard</h1>
        <button onClick={logout} className="btn-secondary">
          Logout
        </button>
      </header>

      <div className={styles.walletCard}>
        <h2>Wallet Balance</h2>
        <div className={styles.balance}>${(walletBalance / 100).toFixed(2)}</div>
        <p className={styles.note}>Minimum withdrawal: $50.00</p>
        {walletBalance >= 5000 && (
          <button className="btn-primary">Request Withdrawal</button>
        )}
      </div>

      <div className={styles.tabs}>
        <button
          className={activeTab === 'uploads' ? styles.activeTab : ''}
          onClick={() => setActiveTab('uploads')}
        >
          My Uploads
        </button>
        <button
          className={activeTab === 'transactions' ? styles.activeTab : ''}
          onClick={() => setActiveTab('transactions')}
        >
          Transactions
        </button>
      </div>

      {error && <div className="error" style={{ margin: '20px' }}>{error}</div>}

      {activeTab === 'uploads' && (
        <div className={styles.section}>
          <h2>Upload Media</h2>
          <div className={styles.uploadBox}>
            <input
              type="file"
              id="fileInput"
              onChange={handleFileUpload}
              accept="image/jpeg,image/png,video/mp4,video/webm"
              disabled={loading}
            />
            <label htmlFor="fileInput" className={styles.uploadLabel}>
              {loading ? 'Uploading...' : 'Click to upload or drag and drop'}
            </label>
          </div>

          <h3>Your Uploads</h3>
          <div className={styles.uploadsList}>
            {uploads.length === 0 ? (
              <p>No uploads yet. Start by uploading your first file!</p>
            ) : (
              uploads.map((upload) => (
                <div key={upload.id} className={styles.uploadItem}>
                  <img
                    src={upload.file_url}
                    alt="Upload thumbnail"
                    className={styles.thumbnail}
                  />
                  <div className={styles.uploadInfo}>
                    <p>Type: {upload.file_type}</p>
                    <p>Earned: ${(upload.earnings / 100).toFixed(2)}</p>
                    <p>{new Date(upload.created_at).toLocaleDateString()}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteUpload(upload.id)}
                    className="btn-secondary"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'transactions' && (
        <div className={styles.section}>
          <h2>Transaction History</h2>
          <div className={styles.transactionsList}>
            {transactions.length === 0 ? (
              <p>No transactions yet</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>{new Date(tx.created_at).toLocaleDateString()}</td>
                      <td>{tx.type}</td>
                      <td className={tx.amount > 0 ? styles.positive : styles.negative}>
                        {tx.amount > 0 ? '+' : ''} ${(Math.abs(tx.amount) / 100).toFixed(2)}
                      </td>
                      <td>{tx.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
