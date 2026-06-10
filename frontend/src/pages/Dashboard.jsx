import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { withdrawalAPI } from '../utils/api';
import { WithdrawalModal } from '../components/WithdrawalModal';
import api from '../utils/api';
import styles from './Dashboard.module.css';

export const Dashboard = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('tasks');
  const [walletBalance, setWalletBalance] = useState(user?.wallet_balance || 0);
  const [stats, setStats] = useState({ submissionCount: 0, totalEarnings: 0, availableTasks: 0 });
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  const minWithdrawal = 500; // $5 in cents

  useEffect(() => {
    if (user) {
      fetchTasks();
      fetchSubmissions();
      fetchTransactions();
      fetchWithdrawals();
      fetchStats();
      setWalletBalance(user.wallet_balance);
    }
  }, [user]);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data.tasks);
    } catch (err) {
      setError('Failed to fetch tasks');
    }
  };

  const fetchSubmissions = async () => {
    try {
      const response = await api.get('/tasks/user/submissions');
      setSubmissions(response.data.submissions);
    } catch (err) {
      console.error('Failed to fetch submissions');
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

  const fetchWithdrawals = async () => {
    try {
      const response = await withdrawalAPI.getWithdrawals();
      setWithdrawals(response.data.withdrawals);
    } catch (err) {
      console.error('Failed to fetch withdrawals');
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/tasks/user/stats');
      setStats(response.data);
    } catch (err) {
      console.error('Failed to fetch stats');
    }
  };

  const handleFileUpload = async (e, taskId) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await api.post(`/submissions/${taskId}/submit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setWalletBalance((prev) => prev + response.data.submission.reward);
      await fetchSubmissions();
      await fetchStats();
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSubmission = async (id) => {
    if (!confirm('Are you sure you want to delete this submission?')) return;

    try {
      const submission = submissions.find((s) => s.id === id);
      await api.delete(`/submissions/${id}`);
      setSubmissions(submissions.filter((s) => s.id !== id));
      if (submission) {
        setWalletBalance((prev) => prev - submission.reward);
      }
      await fetchStats();
    } catch (err) {
      setError('Failed to delete submission');
    }
  };

  const handleWithdrawalSuccess = async () => {
    setShowWithdrawModal(false);
    await fetchTransactions();
    await fetchWithdrawals();
    await fetchStats();
    setWalletBalance((prev) => prev); // Will be updated by fetchStats
  };

  const isTaskCompleted = (taskId) => {
    return submissions.some((s) => s.task_id === taskId);
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'completed':
        return styles.statusCompleted;
      case 'pending':
        return styles.statusPending;
      case 'failed':
        return styles.statusFailed;
      default:
        return styles.statusDefault;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return '✅';
      case 'pending':
        return '⏳';
      case 'failed':
        return '❌';
      default:
        return '•';
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>🎬 Content Creator Hub</h1>
        <button onClick={logout} className="btn-secondary">
          Logout
        </button>
      </header>

      <div className={styles.walletCard}>
        <h2>💎 Your Wallet</h2>
        <div className={styles.balance}>${(walletBalance / 100).toFixed(2)}</div>
        <div className={styles.stats}>
          <div>
            <span className={styles.statLabel}>Completed Tasks</span>
            <span className={styles.statValue}>{stats.submissionCount}</span>
          </div>
          <div>
            <span className={styles.statLabel}>Available Tasks</span>
            <span className={styles.statValue}>{stats.availableTasks}</span>
          </div>
          <div>
            <span className={styles.statLabel}>Total Earned</span>
            <span className={styles.statValue}>${(stats.totalEarnings / 100).toFixed(2)}</span>
          </div>
        </div>
        <p className={styles.note}>Minimum withdrawal: $5.00</p>
        <button
          className="btn-primary"
          onClick={() => setShowWithdrawModal(true)}
          disabled={walletBalance < minWithdrawal}
          style={{
            opacity: walletBalance < minWithdrawal ? 0.5 : 1,
            cursor: walletBalance < minWithdrawal ? 'not-allowed' : 'pointer',
          }}
        >
          {walletBalance < minWithdrawal
            ? `Need $${((minWithdrawal - walletBalance) / 100).toFixed(2)} more`
            : '💳 Request Withdrawal'}
        </button>
      </div>

      <div className={styles.tabs}>
        <button
          className={activeTab === 'tasks' ? styles.activeTab : ''}
          onClick={() => setActiveTab('tasks')}
        >
          Available Tasks
        </button>
        <button
          className={activeTab === 'submissions' ? styles.activeTab : ''}
          onClick={() => setActiveTab('submissions')}
        >
          My Submissions ({submissions.length})
        </button>
        <button
          className={activeTab === 'transactions' ? styles.activeTab : ''}
          onClick={() => setActiveTab('transactions')}
        >
          Earnings
        </button>
        <button
          className={activeTab === 'withdrawals' ? styles.activeTab : ''}
          onClick={() => setActiveTab('withdrawals')}
        >
          Withdrawals ({withdrawals.length})
        </button>
      </div>

      {error && <div className="error" style={{ margin: '20px' }}>{error}</div>}

      {activeTab === 'tasks' && (
        <div className={styles.section}>
          <h2>📝 Available Tasks</h2>
          <div className={styles.tasksList}>
            {tasks.length === 0 ? (
              <p>No tasks available at the moment.</p>
            ) : (
              tasks.map((task) => {
                const completed = isTaskCompleted(task.id);
                return (
                  <div
                    key={task.id}
                    className={`${styles.taskCard} ${completed ? styles.completed : ''}`}
                  >
                    <div className={styles.taskHeader}>
                      <h3>{task.title}</h3>
                      <div className={styles.reward}>
                        ${(task.reward / 100).toFixed(2)}
                      </div>
                    </div>
                    <p className={styles.description}>{task.description}</p>
                    <p className={styles.instruction}>
                      <strong>📋 Instructions:</strong> {task.instruction}
                    </p>
                    <p className={styles.required}>
                      <strong>📁 File type:</strong> {task.required_type === 'image/jpeg' || task.required_type === 'image/png' ? '🖼️ Photo' : '🎥 Video'}
                    </p>
                    {completed && <span className={styles.completedBadge}>✓ Completed</span>}
                    {!completed && (
                      <>
                        <input
                          type="file"
                          id={`file-${task.id}`}
                          onChange={(e) => handleFileUpload(e, task.id)}
                          accept={task.required_type.includes('video') ? 'video/*' : 'image/*'}
                          disabled={loading}
                          style={{ display: 'none' }}
                        />
                        <label
                          htmlFor={`file-${task.id}`}
                          className={styles.uploadButton}
                        >
                          {loading ? '⏳ Uploading...' : '📤 Submit File'}
                        </label>
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {activeTab === 'submissions' && (
        <div className={styles.section}>
          <h2>✅ My Submissions</h2>
          <div className={styles.submissionsList}>
            {submissions.length === 0 ? (
              <p>No submissions yet. Complete a task to get started!</p>
            ) : (
              submissions.map((submission) => (
                <div key={submission.id} className={styles.submissionItem}>
                  <img
                    src={submission.file_url}
                    alt="Submission"
                    className={styles.thumbnail}
                  />
                  <div className={styles.submissionInfo}>
                    <h4>{submission.title}</h4>
                    <p>💰 Earned: ${(submission.reward / 100).toFixed(2)}</p>
                    <p>📅 {new Date(submission.created_at).toLocaleDateString()}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteSubmission(submission.id)}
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
          <h2>💸 Earnings History</h2>
          <div className={styles.transactionsList}>
            {transactions.filter((tx) => tx.type === 'task_completion').length === 0 ? (
              <p>No earnings yet. Complete tasks to earn money!</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>📅 Date</th>
                    <th>📝 Description</th>
                    <th>💵 Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions
                    .filter((tx) => tx.type === 'task_completion')
                    .map((tx) => (
                      <tr key={tx.id}>
                        <td>{new Date(tx.created_at).toLocaleDateString()}</td>
                        <td>{tx.description}</td>
                        <td className={styles.positive}>
                          + ${(tx.amount / 100).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === 'withdrawals' && (
        <div className={styles.section}>
          <h2>💳 Withdrawal History</h2>
          <div className={styles.withdrawalsList}>
            {withdrawals.length === 0 ? (
              <p>No withdrawals yet. Complete tasks and request a withdrawal!</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>📅 Date</th>
                    <th>💰 Amount</th>
                    <th>📊 Status</th>
                  </tr>
                </thead>
                <tbody>
                  {withdrawals.map((withdrawal) => (
                    <tr key={withdrawal.id}>
                      <td>{new Date(withdrawal.created_at).toLocaleDateString()}</td>
                      <td className={styles.withdrawalAmount}>
                        ${(withdrawal.amount / 100).toFixed(2)}
                      </td>
                      <td>
                        <span className={`${styles.statusBadge} ${getStatusBadgeColor(withdrawal.status)}`}>
                          {getStatusIcon(withdrawal.status)} {withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {showWithdrawModal && (
        <WithdrawalModal
          balance={walletBalance}
          onClose={() => setShowWithdrawModal(false)}
          onSuccess={handleWithdrawalSuccess}
        />
      )}
    </div>
  );
};
