import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('🔐 API Request:', config.method?.toUpperCase(), config.url, 'with token');
  } else {
    console.log('🔐 API Request:', config.method?.toUpperCase(), config.url, 'without token');
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('❌ API Error:', error.config?.method?.toUpperCase(), error.config?.url,
                  'Status:', error.response?.status,
                  'Data:', error.response?.data);
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (email, password, username) =>
    api.post('/auth/register', { email, password, username }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  getProfile: () =>
    api.get('/auth/profile'),
};

export const uploadAPI = {
  uploadFile: (formData) =>
    api.post('/uploads/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getUploads: () =>
    api.get('/uploads'),
  deleteUpload: (id) =>
    api.delete(`/uploads/${id}`),
};

export const withdrawalAPI = {
  requestWithdrawal: (amount) =>
    api.post('/withdrawals/request', { amount }),
  getWithdrawals: () =>
    api.get('/withdrawals'),
  getTransactionHistory: () =>
    api.get('/withdrawals/history/transactions'),
};

export default api;
