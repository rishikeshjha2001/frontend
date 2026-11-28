"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiClient, getStoredAuthToken } from '@/lib/api-client';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  const fetchUser = async () => {
    try {
      const response: any = await apiClient.get('/auth/me');
      const currentUser = response.user || response.data || response;
      if (currentUser && currentUser.id) {
        setUser(currentUser);
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(currentUser));
          if (typeof response.token === 'string' && response.token && response.token !== 'null' && response.token !== 'undefined') {
            localStorage.setItem('token', response.token);
          }
        }
      }
    } catch (error: any) {
      // On 401, session is invalid/expired even with HttpOnly cookie
      if (error?.status === 401 || !getStoredAuthToken()) {
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const refreshToken = async () => {
    let storedToken: string | null = null;
    let storedUser: string | null = null;
    if (typeof window !== 'undefined') {
      storedToken = getStoredAuthToken();
      storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (e) {}
      }
    }

    if (storedToken || storedUser) {
      await fetchUser();
      return;
    }

    try {
      const sessionRes: any = await apiClient.get('/auth/session');
      if (sessionRes?.authenticated && sessionRes?.user?.id) {
        setUser(sessionRes.user);
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(sessionRes.user));
          if (typeof sessionRes.token === 'string' && sessionRes.token && sessionRes.token !== 'null' && sessionRes.token !== 'undefined') {
            localStorage.setItem('token', sessionRes.token);
          }
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (e) {}
    }
    refreshToken();

    const handleStorageChange = () => {
      try {
        const storedUser = localStorage.getItem('user');
        if (storedUser) setUser(JSON.parse(storedUser));
        else setUser(null);
      } catch (e) {}
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res: any = await apiClient.post('/auth/login', { email, password }); const token = res?.token || res?.data?.token; if (token && typeof window !== 'undefined') localStorage.setItem('token', token);
      await fetchUser();
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: any) => {
    setIsLoading(true);
    try {
      const res: any = await apiClient.post('/auth/register', data); const token = res?.token || res?.data?.token; if (token && typeof window !== 'undefined') localStorage.setItem('token', token);
      await fetchUser();
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await apiClient.post('/auth/logout', {}).catch(() => {});
    } catch (e) {
      // Ignore network errors on logout
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.clear();
      }
      setUser(null);
      setIsLoading(false);
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, register, logout, refreshToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
