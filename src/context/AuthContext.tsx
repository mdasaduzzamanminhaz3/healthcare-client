"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { clearSession, getStoredUser, login as apiLogin, register as apiRegister } from "@/services/api-client";
import type { Role, User } from "@/lib/types";

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  hasRole: (...roles: Role[]) => boolean;
}
const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { setUser(getStoredUser()); setLoading(false); }, []);
  const value: AuthState = {
    user, loading,
    login: async (email, password) => { const u = await apiLogin(email, password); setUser(u); return u; },
    register: async (name, email, password) => { const u = await apiRegister(name, email, password); setUser(u); return u; },
    logout: () => { clearSession(); setUser(null); },
    hasRole: (...roles) => !!user && roles.includes(user.role),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
