// src/services/api.js
import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh = localStorage.getItem('mg_refresh');
      if (refresh) {
        try {
          const res = await axios.post(`${api.defaults.baseURL}/auth/refresh`, { refreshToken: refresh });
          const { token } = res.data;
          localStorage.setItem('mg_token', token);
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          original.headers['Authorization'] = `Bearer ${token}`;
          return api(original);
        } catch {
          localStorage.removeItem('mg_token');
          localStorage.removeItem('mg_refresh');
          window.location.href = '/login';
        }
      }
    }
    const message = err.response?.data?.message || 'Something went wrong';
    if (err.response?.status !== 401) toast.error(message);
    return Promise.reject(err);
  }
);

export default api;
