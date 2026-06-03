import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchApi } from '../utils/api';

interface UserType {
  id: string; // 🔥 FIX: Mongo là string, không phải number
  email: string;
  name: string;
  role: string;
  phone?: string;
  dob?: string;
  avatar_url?: string;
}

interface AuthContextType {
  user: UserType | null;
  setUser: (user: UserType | null) => void;
  isLoading: boolean;
  logout: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone: string, dob: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
    }

    setIsLoading(false);
  }, []);

  // ===== LOGIN =====
  const login = async (email: string, password: string) => {
    const data = await fetchApi('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    setUser(data.user);
  };

  // ===== REGISTER =====
  const register = async (
    name: string,
    email: string,
    password: string,
    phone: string,
    dob: string
  ) => {
    const data = await fetchApi('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, phone, dob }),
    });

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    setUser(data.user);
  };

  // ===== LOGOUT =====
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, isLoading, logout, login, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};