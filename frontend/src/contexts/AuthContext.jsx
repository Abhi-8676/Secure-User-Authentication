import React, { createContext, useContext, useEffect, useState } from 'react';
import * as authService from '../services/auth.service';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Expose set/get to service
  useEffect(() => {
    authService.setAccessTokenStorage({
      get: () => accessToken,
      set: (t) => setAccessToken(t)
    });
  }, [accessToken]);

  // On mount, try to refresh the token (if refresh cookie present)
  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        const t = await authService.refresh();
        if (!mounted) return;
        if (t) {
          setAccessToken(t);
          // fetch user profile
          const res = await api.get('/api/auth/me');
          setUser({ id: res.data.id, roles: res.data.roles });
        }
      } catch (err) {
        // ignore
      } finally {
        if (mounted) setLoading(false);
      }
    }
    init();
    return () => (mounted = false);
  }, []);

  async function login(email, password) {
    const res = await authService.login(email, password);
    setAccessToken(res.accessToken);
    setUser(res.user);
    return res.user;
  }

  async function logout() {
    await authService.logout();
    setAccessToken(null);
    setUser(null);
  }

  async function register(payload) {
    return authService.register(payload);
  }

  return (
    <AuthContext.Provider value={{ user, accessToken, login, logout, register, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}