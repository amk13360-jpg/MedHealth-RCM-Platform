"use client";

import { useState } from "react";
import { Search, Plus, UserCheck, UserX, Shield, ShieldOff } from "lucide-react";
import { MOCK_USERS } from "@/lib/data";
import { formatDateTime, cn } from "@/lib/utils";
import { ROLE_PERMISSIONS } from "@/lib/auth-context";
import type { User } from "@/lib/types";

export function UsersView() {
  const [users, setUsers] = useState(MOCK_USERS);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.department?.toLowerCase().includes(q) ?? false);
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const toggleActive = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, isActive: !u.isActive } : u))
    );
  };

  const toggleMfa = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, mfaEnabled: !u.mfaEnabled } : u))
    );
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, email or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-sm rounded-md border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="pl-3 pr-8 py-2 text-sm rounded-md border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="all">All Roles</option>
          <option value="admin">Administrator</option>
          <option value="billing">Billing</option>
          <option value="provider">Provider</option>
          <option value="finance">Finance</option>
          <option value="auditor">Auditor</option>
        </select>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm rounded-md hover:bg-primary/90 transition-colors font-medium shrink-0">
          <Plus className="w-4 h-4" />
          New User
        </button>
      </div>

      {/* Role Legend */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(ROLE_PERMISSIONS).map(([role, config]) => (
          <span
            key={role}
            className={cn("px-2.5 py-1 rounded-full text-xs font-medium border border-transparent", config.color)}
          >
            {config.label}: {users.filter((u) => u.role === role).length}
          </span>
        ))}
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50 border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">User</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Role</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Department</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Last Login</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">MFA</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Created</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => {
                const rp = ROLE_PERMISSIONS[user.role];
                return (
                  <tr
                    key={user.id}
                    className={cn(
                      "border-b border-border/60 last:border-0 hover:bg-secondary/30 transition-colors",
                      !user.isActive && "opacity-60"
                    )}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold shrink-0">
                          {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{user.name}</p>
                          <p className="text-[11px] text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("px-2 py-0.5 rounded text-[11px] font-semibold", rp.color)}>
                        {rp.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{user.department ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {formatDateTime(user.lastLogin)}
                    </td>
                    <td className="px-4 py-3">
                      {user.mfaEnabled ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 text-xs font-medium">
                          <Shield className="w-3 h-3" /> Enabled
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-500 text-xs font-medium">
                          <ShieldOff className="w-3 h-3" /> Disabled
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border",
                          user.isActive
                            ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        )}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {new Date(user.createdAt).toLocaleDateString("en-ZA")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => toggleMfa(user.id)}
                          className={cn(
                            "p-1.5 rounded hover:bg-secondary transition-colors",
                            user.mfaEnabled ? "text-emerald-600" : "text-amber-500"
                          )}
                          title={user.mfaEnabled ? "Disable MFA" : "Enable MFA"}
                        >
                          {user.mfaEnabled ? <Shield className="w-4 h-4" /> : <ShieldOff className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => toggleActive(user.id)}
                          className={cn(
                            "p-1.5 rounded hover:bg-secondary transition-colors",
                            user.isActive ? "text-red-500" : "text-emerald-600"
                          )}
                          title={user.isActive ? "Deactivate user" : "Activate user"}
                        >
                          {user.isActive ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 border-t border-border bg-secondary/20 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Showing {filtered.length} of {users.length} users
          </p>
          <p className="text-xs text-muted-foreground">
            {users.filter((u) => u.isActive).length} active · {users.filter((u) => u.mfaEnabled).length} MFA-enabled
          </p>
        </div>
      </div>
    </div>
  );
}
