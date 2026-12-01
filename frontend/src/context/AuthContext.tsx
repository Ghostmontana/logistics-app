import React, { createContext, useContext, useState } from 'react';
import { AuthUser, UserRole } from '../types';
import { loginApi, registerApi, elevateToAdminApi } from '../api/client';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (
    username: string,
    email: string,
    password: string,
    role: UserRole,
    security_key?: string
  ) => Promise<{ success: boolean; error?: string }>;
  elevateToAdmin: (
    username: string,
    password: string,
    security_key: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  quickLoginAsCustomer: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const login = async (username: string, password: string) => {
    setLoading(true);
    try {
      const response = await loginApi({ username, password });
      setUser(response.data.user);
      return { success: true };
    } catch (err: any) {
      const detail = err.response?.data?.detail || 'Login failed. Check your credentials.';
      return { success: false, error: detail };
    } finally {
      setLoading(false);
    }
  };

  const register = async (
    username: string,
    email: string,
    password: string,
    role: UserRole,
    security_key?: string
  ) => {
    setLoading(true);
    try {
      const response = await registerApi({ username, email, password, role, security_key });
      setUser(response.data.user);
      return { success: true };
    } catch (err: any) {
      const errors = err.response?.data;
      let msg = 'Registration failed.';
      if (typeof errors === 'object') {
        const firstKey = Object.keys(errors)[0];
        msg = Array.isArray(errors[firstKey]) ? errors[firstKey][0] : errors[firstKey];
      }
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const elevateToAdmin = async (
    username: string,
    password: string,
    security_key: string
  ) => {
    setLoading(true);
    try {
      const response = await elevateToAdminApi({ username, password, security_key });
      setUser(response.data.user);
      return { success: true };
    } catch (err: any) {
      const detail = err.response?.data?.detail || 'Failed to elevate account to admin.';
      return { success: false, error: detail };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
  };

  // Only the customer demo is left, per user instructions
  const quickLoginAsCustomer = () => {
    setUser({ id: 3, username: 'john_customer', email: 'john@gmail.com', role: 'customer', is_staff: false });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        elevateToAdmin,
        logout,
        quickLoginAsCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
