import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { ClaimStatus, PaymentStatus } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-ZA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString("en-ZA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getClaimStatusConfig(status: ClaimStatus): {
  label: string;
  className: string;
} {
  const map: Record<ClaimStatus, { label: string; className: string }> = {
    draft: { label: "Draft", className: "bg-slate-100 text-slate-700 border-slate-200" },
    submitted: { label: "Submitted", className: "bg-blue-100 text-blue-700 border-blue-200" },
    under_review: { label: "Under Review", className: "bg-amber-100 text-amber-700 border-amber-200" },
    approved: { label: "Approved", className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
    rejected: { label: "Rejected", className: "bg-red-100 text-red-700 border-red-200" },
    paid: { label: "Paid", className: "bg-teal-100 text-teal-700 border-teal-200" },
    appealed: { label: "Appealed", className: "bg-orange-100 text-orange-700 border-orange-200" },
  };
  return map[status];
}

export function getPaymentStatusConfig(status: PaymentStatus): {
  label: string;
  className: string;
} {
  const map: Record<PaymentStatus, { label: string; className: string }> = {
    pending: { label: "Pending", className: "bg-amber-100 text-amber-700 border-amber-200" },
    processing: { label: "Processing", className: "bg-blue-100 text-blue-700 border-blue-200" },
    completed: { label: "Completed", className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
    failed: { label: "Failed", className: "bg-red-100 text-red-700 border-red-200" },
    reversed: { label: "Reversed", className: "bg-slate-100 text-slate-700 border-slate-200" },
  };
  return map[status];
}

export function getAuditActionConfig(action: string): {
  label: string;
  className: string;
} {
  const map: Record<string, { label: string; className: string }> = {
    LOGIN:     { label: "Login",     className: "bg-blue-100 text-blue-700" },
    LOGOUT:    { label: "Logout",    className: "bg-slate-100 text-slate-700" },
    CREATE:    { label: "Create",    className: "bg-emerald-100 text-emerald-700" },
    UPDATE:    { label: "Update",    className: "bg-amber-100 text-amber-700" },
    DELETE:    { label: "Delete",    className: "bg-red-100 text-red-700" },
    VIEW:      { label: "View",      className: "bg-slate-100 text-slate-700" },
    EXPORT:    { label: "Export",    className: "bg-indigo-100 text-indigo-700" },
    APPROVE:   { label: "Approve",   className: "bg-emerald-100 text-emerald-700" },
    REJECT:    { label: "Reject",    className: "bg-red-100 text-red-700" },
    SUBMIT:    { label: "Submit",    className: "bg-blue-100 text-blue-700" },
    RECONCILE: { label: "Reconcile", className: "bg-teal-100 text-teal-700" },
  };
  return map[action] ?? { label: action, className: "bg-slate-100 text-slate-700" };
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
