"use client";

import { useState } from "react";
import { Search, CheckCircle, RefreshCw, ChevronDown, Download } from "lucide-react";
import { MOCK_PAYMENTS } from "@/lib/data";
import { formatCurrency, formatDate, formatDateTime, getPaymentStatusConfig, cn } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Payment, PaymentStatus } from "@/lib/types";

export function PaymentsView() {
  const [payments, setPayments] = useState(MOCK_PAYMENTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = payments.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      p.claimNumber.toLowerCase().includes(q) ||
      p.providerName.toLowerCase().includes(q) ||
      p.patientName.toLowerCase().includes(q) ||
      (p.referenceNumber?.toLowerCase().includes(q) ?? false);
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleReconcile = (id: string) => {
    setPayments((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              status: "completed" as PaymentStatus,
              reconciledAt: new Date().toISOString(),
              reconciledBy: "Nomsa Dlamini",
              referenceNumber: p.referenceNumber ?? `PAY-${Date.now()}`,
              bankReference: p.bankReference ?? `BANK${Date.now()}`,
            }
          : p
      )
    );
  };

  const totals = {
    pending: filtered.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0),
    processing: filtered.filter((p) => p.status === "processing").reduce((s, p) => s + p.amount, 0),
    completed: filtered.filter((p) => p.status === "completed").reduce((s, p) => s + p.amount, 0),
  };

  return (
    <div className="space-y-4">
      {/* Summary Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium mb-1">Pending Disbursement</p>
          <p className="text-xl font-bold text-amber-600">{formatCurrency(totals.pending)}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {filtered.filter((p) => p.status === "pending").length} payments
          </p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium mb-1">In Processing</p>
          <p className="text-xl font-bold text-blue-600">{formatCurrency(totals.processing)}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {filtered.filter((p) => p.status === "processing").length} payments
          </p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium mb-1">Completed & Reconciled</p>
          <p className="text-xl font-bold text-emerald-600">{formatCurrency(totals.completed)}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {filtered.filter((p) => p.status === "completed").length} payments
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by claim number, provider, patient or reference..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-sm rounded-md border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2 text-sm rounded-md border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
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
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Claim #</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Provider</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Patient</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Scheme</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Method</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Amount</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Reference</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Reconciled</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((payment) => {
                const sc = getPaymentStatusConfig(payment.status);
                return (
                  <tr key={payment.id} className="border-b border-border/60 last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-foreground">{payment.claimNumber}</td>
                    <td className="px-4 py-3 text-foreground text-xs">{payment.providerName}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{payment.patientName}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{payment.medicalScheme}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-secondary border border-border text-foreground">
                        {payment.paymentMethod}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-foreground">
                      {formatCurrency(payment.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={sc.label} className={sc.className} />
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground">
                      {payment.referenceNumber ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {payment.reconciledAt ? (
                        <div>
                          <p className="text-emerald-600 flex items-center gap-1 font-medium">
                            <CheckCircle className="w-3 h-3" /> Reconciled
                          </p>
                          <p className="text-[10px] text-muted-foreground">{payment.reconciledBy}</p>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {(payment.status === "processing" || payment.status === "pending") && (
                        <button
                          onClick={() => handleReconcile(payment.id)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                          title="Mark as reconciled"
                        >
                          <RefreshCw className="w-3 h-3" /> Reconcile
                        </button>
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
            Showing {filtered.length} of {payments.length} payments
          </p>
          <p className="text-xs font-semibold text-foreground">
            Total: {formatCurrency(filtered.reduce((s, p) => s + p.amount, 0))}
          </p>
        </div>
      </div>
    </div>
  );
}
