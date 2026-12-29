'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from '@/types';
import {
  api,
  clearAuth,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
} from '@/lib/api';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  loginWithOtp: (email: string, otp: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    otp: string;
    upiId?: string;
  }) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<User | null>;
  updateProfile: (payload: { name?: string; upiId?: string; otp: string }) => Promise<User>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    const existingToken = getToken();
    if (!existingToken) {
      setUser(null);
      setTokenState(null);
      return null;
    }

    const { data } = await api.get<{ user: User }>('/auth/me');
    setUser(data.user);
    setStoredUser(data.user);
    setTokenState(existingToken);
    return data.user;
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const existingToken = getToken();
      if (!existingToken) {
        if (active) setLoading(false);
        return;
      }

      const cachedUser = getStoredUser();
      if (cachedUser && active) {
        setUser(cachedUser);
        setTokenState(existingToken);
      }

      try {
        const { data } = await api.get<{ user: User }>('/auth/me');
        if (active) {
          setUser(data.user);
          setTokenState(existingToken);
          setStoredUser(data.user);
        }
      } catch (err: unknown) {
        const status = (err as { response?: { status?: number } })?.response?.status;
        if (status === 401 && active) {
          clearAuth();
          setUser(null);
          setTokenState(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    const { data } = await api.post<{ token: string; user: User }>('/auth/login', {
      email,
      password,
    });
    setToken(data.token);
    setStoredUser(data.user);
    setTokenState(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const loginWithOtp = useCallback(async (email: string, otp: string): Promise<User> => {
    const { data } = await api.post<{ token: string; user: User }>('/auth/login-otp', {
      email,
      otp,
    });
    setToken(data.token);
    setStoredUser(data.user);
    setTokenState(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      confirmPassword: string;
      otp: string;
      upiId?: string;
    }): Promise<User> => {
      const { data } = await api.post<{ token: string; user: User }>('/auth/register', payload);
      setToken(data.token);
      setStoredUser(data.user);
      setTokenState(data.token);
      setUser(data.user);
      return data.user;
    },
    []
  );

  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
    setTokenState(null);
  }, []);

  const updateProfile = useCallback(
    async (payload: { name?: string; upiId?: string; otp: string }): Promise<User> => {
      const { data } = await api.put<{ user: User }>('/auth/me', payload);
      setUser(data.user);
      setStoredUser(data.user);
      return data.user;
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        loginWithOtp,
        register,
        logout,
        refreshUser,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
