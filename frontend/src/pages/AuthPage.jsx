import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import styles from './AuthPage.module.css';

export const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    username: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('📨 AuthPage: Form submitted, isLogin:', isLogin);
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        console.log('🔐 AuthPage: Calling login function');
        await login(formData.email, formData.password);
      } else {
        console.log('📝 AuthPage: Calling register function');
        await register(formData.email, formData.password, formData.username);
      }
      console.log('✅ AuthPage: Auth successful, navigating to dashboard');
      navigate('/dashboard');
    } catch (err) {
      console.error('❌ AuthPage: Auth error:', err);
      const errorMsg = err.response?.data?.error || 'Failed to authenticate';
      console.log('📋 AuthPage: Setting error:', errorMsg);
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1>🎬 {isLogin ? 'Welcome Back' : 'Create Account'}</h1>
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label>📧 Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </div>

          {!isLogin && (
            <div className={styles.formGroup}>
              <label>👤 Username</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Choose a unique username"
                required
              />
            </div>
          )}

          <div className={styles.formGroup}>
            <label>🔐 Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <div className="error">{error}</div>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? '⏳ Loading...' : (isLogin ? '✨ Login' : '✨ Sign Up')}
          </button>
        </form>

        <p className={styles.toggle}>
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className={styles.toggleBtn}
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
};
