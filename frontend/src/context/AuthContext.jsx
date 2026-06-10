import React, { createContext, useState, useEffect } from 'react';
import { authAPI } from '../utils/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    console.log('🔐 AuthContext initialized, token exists:', !!token);
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchProfile = async () => {
    try {
      console.log('📋 AuthContext: Fetching profile...');
      const response = await authAPI.getProfile();
      console.log('✅ AuthContext: Profile fetched successfully:', response.data.user);
      setUser(response.data.user);
      setError(null);
    } catch (err) {
      console.error('❌ AuthContext: Failed to fetch profile:', err.response?.status, err.response?.data);
      localStorage.removeItem('token');
      setUser(null);
      setError(err.response?.data?.error || 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const register = async (email, password, username) => {
    setLoading(true);
    try {
      console.log('📝 AuthContext: Registering user:', email);
      const response = await authAPI.register(email, password, username);
      console.log('✅ AuthContext: Registration successful');
      localStorage.setItem('token', response.data.token);
      setUser(response.data.user);
      setError(null);
      return response.data;
    } catch (err) {
      console.error('❌ AuthContext: Registration failed:', err.response?.data);
      setError(err.response?.data?.error || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    console.log('🔐 AuthContext: Attempting login for', email);
    try {
      const response = await authAPI.login(email, password);
      console.log('✅ AuthContext: Login successful');
      localStorage.setItem('token', response.data.token);
      setUser(response.data.user);
      setError(null);
      return response.data;
    } catch (err) {
      console.error('❌ AuthContext: Login failed:', err.response?.status, err.response?.data);
      const errorMsg = err.response?.data?.error || 'Login failed';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    console.log('🚪 AuthContext: Logging out');
    localStorage.removeItem('token');
    setUser(null);
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
