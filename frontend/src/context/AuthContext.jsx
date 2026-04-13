import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { socketService } from '../services/socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('mg_token');
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      api.get('/auth/me')
        .then(res => { setUser(res.data.user); socketService.connect(token); })
        .catch(() => { localStorage.removeItem('mg_token'); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, refreshToken, user } = res.data;
    localStorage.setItem('mg_token', token);
    localStorage.setItem('mg_refresh', refreshToken);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(user);
    socketService.connect(token);
    return user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('mg_token');
    localStorage.removeItem('mg_refresh');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    socketService.disconnect();
  }, []);

  const updateUser = useCallback((updates) => {
    setUser(prev => ({ ...prev, ...updates }));
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
