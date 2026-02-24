"use client";

import { Bell, Search, ChevronDown } from "lucide-react";
import { useAuth, ROLE_PERMISSIONS } from "@/lib/auth-context";
import { MOCK_USERS } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const { currentUser, switchRole } = useAuth();
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);

  return (
    <header className="flex items-center justify-between h-14 px-6 bg-card border-b border-border shrink-0">
      <div>
        <h1 className="text-base font-semibold text-foreground">{title}</h1>
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:flex items-center">
          <Search className="absolute left-2.5 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search claims, patients..."
            className="pl-8 pr-3 py-1.5 text-xs rounded-md border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring w-52"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-destructive" />
        </button>

        {/* Role Switcher (Demo) */}
        {currentUser && (
          <div className="relative">
            <button
              onClick={() => setShowRoleSwitcher((v) => !v)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-background hover:bg-secondary text-xs font-medium transition-colors"
            >
              <span
                className={cn(
                  "px-1.5 py-0.5 rounded text-[10px] font-semibold",
                  ROLE_PERMISSIONS[currentUser.role].color
                )}
              >
                {ROLE_PERMISSIONS[currentUser.role].label}
              </span>
              <span className="text-muted-foreground hidden sm:block">{currentUser.name.split(" ")[0]}</span>
              <ChevronDown className="w-3 h-3 text-muted-foreground" />
            </button>

            {showRoleSwitcher && (
              <div className="absolute right-0 top-full mt-1 w-64 bg-card border border-border rounded-lg shadow-lg z-50 py-1">
                <p className="px-3 py-1.5 text-[10px] uppercase tracking-widest font-semibold text-muted-foreground border-b border-border">
                  Switch Demo Role
                </p>
                {MOCK_USERS.filter((u) => u.isActive).map((user) => (
                  <button
                    key={user.id}
                    onClick={() => {
                      switchRole(user.id);
                      setShowRoleSwitcher(false);
                    }}
                    className={cn(
                      "flex items-center gap-3 w-full px-3 py-2 text-left hover:bg-secondary transition-colors",
                      currentUser.id === user.id && "bg-secondary"
                    )}
                  >
                    <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-bold shrink-0">
                      {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">{user.name}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {ROLE_PERMISSIONS[user.role].label}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
