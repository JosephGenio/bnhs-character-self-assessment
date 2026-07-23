import { createContext, useContext, useState, type ReactNode } from 'react';
import { login as loginApi } from '../api/auth.api';

interface AuthContextValue {
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem('admin_token'));

  async function login(email: string, password: string) {
    const newToken = await loginApi(email, password);
    localStorage.setItem('admin_token', newToken);
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem('admin_token');
    setToken(null);
  }

  return <AuthContext.Provider value={{ token, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
