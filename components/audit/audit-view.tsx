"use client";

import { useState } from "react";
import { Search, Download, CheckCircle, XCircle, ChevronDown } from "lucide-react";
import { MOCK_AUDIT_LOGS } from "@/lib/data";
import { formatDateTime, getAuditActionConfig, cn } from "@/lib/utils";
import type { UserRole } from "@/lib/types";

const ACTION_OPTIONS = [
  "all", "LOGIN", "LOGOUT", "CREATE", "UPDATE", "DELETE",
  "VIEW", "EXPORT", "APPROVE", "REJECT", "SUBMIT", "RECONCILE",
];

const ROLE_OPTIONS: { label: string; value: string }[] = [
  { label: "All Roles", value: "all" },
  { label: "Administrator", value: "admin" },
  { label: "Billing", value: "billing" },
  { label: "Provider", value: "provider" },
  { label: "Finance", value: "finance" },
  { label: "Auditor", value: "auditor" },
];

export function AuditView() {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [successFilter, setSuccessFilter] = useState("all");

  const filtered = MOCK_AUDIT_LOGS.filter((log) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      log.userName.toLowerCase().includes(q) ||
      log.resource.toLowerCase().includes(q) ||
      log.details.toLowerCase().includes(q) ||
      log.ipAddress.includes(q);
    const matchAction = actionFilter === "all" || log.action === actionFilter;
    const matchRole = roleFilter === "all" || log.userRole === roleFilter;
    const matchSuccess =
      successFilter === "all" ||
      (successFilter === "success" && log.success) ||
      (successFilter === "failed" && !log.success);
    return matchSearch && matchAction && matchRole && matchSuccess;
  });

  return (
    <div className="space-y-4">
      {/* Compliance Banner */}
      <div className="flex items-start gap-3 p-4 bg-primary/5 border border-primary/20 rounded-lg">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
          <CheckCircle className="w-4 h-4 text-primary" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">POPIA-Compliant Immutable Audit Trail</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            All system events are recorded in compliance with POPIA Section 19 and the Protection of Personal Information Act. Logs are tamper-proof, timestamped, and include user identity, IP address, resource accessed, and outcome. Retention period: 5 years.
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by user, action, resource or IP address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-sm rounded-md border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <div className="relative">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2 text-sm rounded-md border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {ACTION_OPTIONS.map((a) => (
              <option key={a} value={a}>{a === "all" ? "All Actions" : a}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
        </div>
        <div className="relative">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2 text-sm rounded-md border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
        </div>
        <div className="relative">
          <select
            value={successFilter}
            onChange={(e) => setSuccessFilter(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2 text-sm rounded-md border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="all">All Outcomes</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border border-border bg-card text-foreground text-sm rounded-md hover:bg-secondary transition-colors font-medium shrink-0">
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50 border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Timestamp</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">User</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Role</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Action</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Resource</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Details</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">IP Address</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Outcome</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log) => {
                const ac = getAuditActionConfig(log.action);
                return (
                  <tr
                    key={log.id}
                    className={cn(
                      "border-b border-border/60 last:border-0 hover:bg-secondary/30 transition-colors",
                      !log.success && "bg-red-50/30"
                    )}
                  >
                    <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground whitespace-nowrap">
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 text-primary text-[9px] font-bold flex items-center justify-center shrink-0">
                          {log.userName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                        </div>
                        <span className="text-xs font-medium text-foreground">{log.userName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[11px] text-muted-foreground capitalize">{log.userRole}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold", ac.className)}>
                        {ac.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-foreground">
                      <span className="font-medium">{log.resource}</span>
                      {log.resourceId && (
                        <span className="ml-1 font-mono text-[10px] text-muted-foreground">({log.resourceId})</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground max-w-[240px] truncate" title={log.details}>
                      {log.details}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground">{log.ipAddress}</td>
                    <td className="px-4 py-3">
                      {log.success ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 text-[11px] font-medium">
                          <CheckCircle className="w-3.5 h-3.5" /> Success
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-500 text-[11px] font-medium">
                          <XCircle className="w-3.5 h-3.5" /> Failed
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 border-t border-border bg-secondary/20 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Showing {filtered.length} of {MOCK_AUDIT_LOGS.length} log entries
          </p>
          <p className="text-[11px] text-muted-foreground">
            {filtered.filter((l) => !l.success).length} failed events in current filter
          </p>
        </div>
      </div>
    </div>
  );
}
