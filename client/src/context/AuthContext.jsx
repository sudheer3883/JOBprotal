import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('jobify_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = useCallback(async () => {
    const token = localStorage.getItem('jobify_token');
    if (!token) {
      setUser(null);
      setProfile(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setProfile(data.profile || null);
      localStorage.setItem('jobify_user', JSON.stringify(data.user));
    } catch {
      localStorage.removeItem('jobify_token');
      localStorage.removeItem('jobify_user');
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('jobify_token', data.token);
    localStorage.setItem('jobify_user', JSON.stringify(data.user));
    setUser(data.user);
    await fetchCurrentUser();
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('jobify_token', data.token);
    localStorage.setItem('jobify_user', JSON.stringify(data.user));
    setUser(data.user);
    await fetchCurrentUser();
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore network errors on logout
    } finally {
      localStorage.removeItem('jobify_token');
      localStorage.removeItem('jobify_user');
      setUser(null);
      setProfile(null);
    }
  };

  const getDashboardPath = (role = user?.role) => {
    if (role === 'admin') return '/admin/overview';
    if (role === 'recruiter') return '/recruiter/overview';
    return '/student/overview';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        login,
        register,
        logout,
        refreshUser: fetchCurrentUser,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
