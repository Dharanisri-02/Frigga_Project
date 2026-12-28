import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { getStoredToken, setStoredToken, setUnauthorizedHandler } from '../services/api';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    setStoredToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      clearSession();
      toast.error(message);
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    let mounted = true;

    async function bootstrapSession() {
      const token = getStoredToken();
      if (!token) {
        if (mounted) setIsLoading(false);
        return;
      }

      try {
        const res = await fetchCurrentUser();
        if (mounted) setUser(res.user);
      } catch {
        if (mounted) clearSession();
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    bootstrapSession();
    return () => {
      mounted = false;
    };
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const res = await loginUser(credentials);
    setStoredToken(res.token);
    setUser(res.user);
    return res;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await registerUser(payload);
    setStoredToken(res.token);
    setUser(res.user);
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await logoutUser();
      }
    } catch {
      // Clear local session even if server request fails
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      register,
      logout,
      updateUser,
    }),
    [user, isLoading, login, register, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
