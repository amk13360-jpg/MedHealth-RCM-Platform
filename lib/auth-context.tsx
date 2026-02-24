"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { User, UserRole } from "./types";
import { MOCK_USERS } from "./data";

interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Default to null — require explicit login
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const login = useCallback(
    (email: string, password: string): { success: boolean; error?: string } => {
      if (!email.trim()) return { success: false, error: "Email is required." };
      if (!password.trim()) return { success: false, error: "Password is required." };

      const user = MOCK_USERS.find(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );

      if (!user) {
        return { success: false, error: "No account found with that email address." };
      }

      if (!user.isActive) {
        return {
          success: false,
          error: `Account for ${user.name} is deactivated. Contact your administrator.`,
        };
      }

      // Demo: password is always "demo" for all users
      if (password !== "demo") {
        return {
          success: false,
          error: 'Incorrect password. Use "demo" for all demo accounts.',
        };
      }

      setCurrentUser(user);
      return { success: true };
    },
    []
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        login,
        logout,
        isAuthenticated: currentUser !== null,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export const ROLE_PERMISSIONS: Record<
  UserRole,
  { label: string; color: string; canAccessModules: string[] }
> = {
  admin: {
    label: "Administrator",
    color: "bg-red-100 text-red-800",
    canAccessModules: [
      "dashboard",
      "patients",
      "providers",
      "claims",
      "payments",
      "reports",
      "audit",
      "users",
      "settings",
    ],
  },
  billing: {
    label: "Billing Specialist",
    color: "bg-blue-100 text-blue-800",
    canAccessModules: ["dashboard", "patients", "providers", "claims", "payments"],
  },
  provider: {
    label: "Healthcare Provider",
    color: "bg-emerald-100 text-emerald-800",
    canAccessModules: ["dashboard", "patients", "claims"],
  },
  finance: {
    label: "Finance Officer",
    color: "bg-amber-100 text-amber-800",
    canAccessModules: ["dashboard", "payments", "reports"],
  },
  auditor: {
    label: "Compliance Auditor",
    color: "bg-slate-100 text-slate-800",
    canAccessModules: ["dashboard", "reports", "audit"],
  },
};

// Maps module id to its route path for redirect logic
export const MODULE_ROUTES: Record<string, string> = {
  dashboard: "/",
  patients: "/patients",
  providers: "/providers",
  claims: "/claims",
  payments: "/payments",
  reports: "/reports",
  audit: "/audit",
  users: "/users",
  settings: "/settings",
};
