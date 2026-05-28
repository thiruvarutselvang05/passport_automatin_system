import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { connectSocket, disconnectSocket } from '../socket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      api.get('/auth/me')
        .then(res => { setUser(res.data); connectSocket(); })
        .catch(() => { localStorage.clear(); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { accessToken, refreshToken, token, user: u, requiresVerification, pendingEmail } = res.data;

    // Email not yet verified — return the flag to the caller (LoginPage handles OTP screen)
    if (requiresVerification) {
      return { requiresVerification: true, pendingEmail };
    }

    localStorage.setItem('accessToken', accessToken || token);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    setUser(u);
    connectSocket();
    return u;
  }, []);

  const register = useCallback(async (data) => {
    const res = await api.post('/auth/register', data);
    const { requiresVerification, pendingEmail } = res.data;
    // Registration just creates the account + sends OTP.
    // Do NOT store tokens or set user yet — email is unverified.
    // verifyLoginOtp() handles token storage after OTP is confirmed.
    if (requiresVerification) {
      return { requiresVerification: true, pendingEmail };
    }
    // Fallback (e.g. OAuth flow that skips OTP)
    const { accessToken, refreshToken, token, user: u } = res.data;
    if (accessToken || token) {
      localStorage.setItem('accessToken', accessToken || token);
      if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
      setUser(u);
      connectSocket();
    }
    return u;
  }, []);

  const verifyLoginOtp = useCallback(async (email, otp) => {
    const res = await api.post('/auth/verify-otp', { email, otp, purpose: 'verify' });
    const { accessToken, refreshToken, token, user: u } = res.data;
    localStorage.setItem('accessToken', accessToken || token);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    setUser(u);
    connectSocket();
    return u;
  }, []);

  const resendLoginOtp = useCallback(async (email) => {
    await api.post('/auth/resend-otp', { email });
  }, []);

  const logout = useCallback(() => {
    localStorage.clear();
    setUser(null);
    disconnectSocket();
  }, []);

  const updateUser = useCallback((data) => setUser(prev => ({ ...prev, ...data })), []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, verifyLoginOtp, resendLoginOtp }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};

export default AuthContext;
