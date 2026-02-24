"use client";

import { useState } from "react";
import { Search, Plus, Eye, CheckCircle, XCircle, ChevronDown, AlertCircle, Info } from "lucide-react";
import { MOCK_CLAIMS } from "@/lib/data";
import { formatCurrency, formatDate, getClaimStatusConfig, cn } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";
import { NewClaimForm } from "@/components/claims/new-claim-form";
import { useAuth } from "@/lib/auth-context";
import type { Claim, ClaimStatus } from "@/lib/types";

function ClaimDetailModal({
  claim,
  onClose,
  onApprove,
  onReject,
  canAdjudicate: userCanAdjudicate,
}: {
  claim: Claim;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  canAdjudicate: boolean;
}) {
  const sc = getClaimStatusConfig(claim.status);
  const canAdjudicate = userCanAdjudicate && (claim.status === "submitted" || claim.status === "under_review");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-card border border-border rounded-xl shadow-xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <h2 className="text-base font-semibold text-foreground">{claim.claimNumber}</h2>
            <p className="text-xs text-muted-foreground">
              {claim.patientName} · {claim.providerName} · Submitted {formatDate(claim.submittedDate)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge label={sc.label} className={sc.className} />
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-lg ml-2">×</button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Claim Header */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-[11px] text-muted-foreground">Medical Scheme</p>
              <p className="font-medium text-foreground">{claim.medicalScheme}</p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">Membership #</p>
              <p className="font-mono text-foreground">{claim.membershipNumber || "N/A"}</p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">Service Date</p>
              <p className="text-foreground">{formatDate(claim.serviceDate)}</p>
            </div>
            {claim.authorisationNumber && (
              <div>
                <p className="text-[11px] text-muted-foreground">Authorisation #</p>
                <p className="font-mono text-foreground">{claim.authorisationNumber}</p>
              </div>
            )}
            {claim.processedBy && (
              <div>
                <p className="text-[11px] text-muted-foreground">Processed By</p>
                <p className="text-foreground">{claim.processedBy}</p>
              </div>
            )}
            {claim.processedDate && (
              <div>
                <p className="text-[11px] text-muted-foreground">Processed Date</p>
                <p className="text-foreground">{formatDate(claim.processedDate)}</p>
              </div>
            )}
          </div>

          {/* Rejection reason */}
          {claim.rejectionReason && (
            <div className="flex gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-red-700">Rejection Reason</p>
                <p className="text-xs text-red-600 mt-0.5">{claim.rejectionReason}</p>
              </div>
            </div>
          )}

          {/* Line Items */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              Claim Line Items
            </h3>
            <div className="border border-border rounded-lg overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-secondary/50 border-b border-border">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold text-muted-foreground">ICD-10 Code</th>
                    <th className="text-left px-3 py-2 font-semibold text-muted-foreground">Description</th>
                    <th className="text-left px-3 py-2 font-semibold text-muted-foreground">NAPPI</th>
                    <th className="text-right px-3 py-2 font-semibold text-muted-foreground">Qty</th>
                    <th className="text-right px-3 py-2 font-semibold text-muted-foreground">Unit Price</th>
                    <th className="text-right px-3 py-2 font-semibold text-muted-foreground">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {claim.lineItems.map((item) => (
                    <tr key={item.id} className="border-b border-border/60 last:border-0">
                      <td className="px-3 py-2.5 font-mono font-semibold text-primary">{item.icd10Code}</td>
                      <td className="px-3 py-2.5 text-foreground">
                        <p className="font-medium">{item.description}</p>
                        <p className="text-[10px] text-muted-foreground">{item.icd10Description}</p>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-muted-foreground">{item.nappiCode ?? "—"}</td>
                      <td className="px-3 py-2.5 text-right text-foreground">{item.quantity}</td>
                      <td className="px-3 py-2.5 text-right text-foreground">{formatCurrency(item.unitPrice)}</td>
                      <td className="px-3 py-2.5 text-right font-semibold text-foreground">{formatCurrency(item.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-secondary/30 border-t border-border">
                  <tr>
                    <td colSpan={5} className="px-3 py-2.5 text-right font-semibold text-foreground text-xs">
                      Total Claimed
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold text-foreground">
                      {formatCurrency(claim.totalAmount)}
                    </td>
                  </tr>
                  {claim.approvedAmount !== undefined && (
                    <tr>
                      <td colSpan={5} className="px-3 py-2 text-right text-xs font-semibold text-emerald-700">
                        Approved Amount
                      </td>
                      <td className="px-3 py-2 text-right font-bold text-emerald-700">
                        {formatCurrency(claim.approvedAmount)}
                      </td>
                    </tr>
                  )}
                </tfoot>
              </table>
            </div>
          </div>

          {claim.notes && (
            <div className="p-3 bg-secondary/40 rounded-lg">
              <p className="text-[11px] font-semibold text-muted-foreground mb-1">Notes</p>
              <p className="text-xs text-foreground">{claim.notes}</p>
            </div>
          )}

          {/* Actions */}
          {canAdjudicate && (
            <div className="flex gap-3 pt-2 border-t border-border">
              <button
                onClick={() => { onApprove(claim.id); onClose(); }}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-md transition-colors"
              >
                <CheckCircle className="w-4 h-4" /> Approve Claim
              </button>
              <button
                onClick={() => { onReject(claim.id); onClose(); }}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-md transition-colors"
              >
                <XCircle className="w-4 h-4" /> Reject Claim
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const STATUS_OPTIONS: { label: string; value: string }[] = [
  { label: "All Statuses", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Submitted", value: "submitted" },
  { label: "Under Review", value: "under_review" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "Paid", value: "paid" },
  { label: "Appealed", value: "appealed" },
];

export function ClaimsView() {
  const { currentUser } = useAuth();

  // Providers only see their own claims; all other roles see all claims
  const baseClaims = currentUser?.role === "provider"
    ? MOCK_CLAIMS.filter((c) => c.providerId === "pr-001" || c.providerName === currentUser.name)
    : MOCK_CLAIMS;

  const [claims, setClaims] = useState(baseClaims);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Claim | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);

  // Billing-only can approve/reject; providers can only submit
  const canAdjudicate = currentUser?.role === "admin" || currentUser?.role === "billing";

  const filtered = claims.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      c.claimNumber.toLowerCase().includes(q) ||
      c.patientName.toLowerCase().includes(q) ||
      c.providerName.toLowerCase().includes(q) ||
      c.medicalScheme.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleApprove = (id: string) => {
    setClaims((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: "approved" as ClaimStatus, approvedAmount: c.totalAmount, processedDate: new Date().toISOString().split("T")[0], processedBy: "Current User" }
          : c
      )
    );
  };

  const handleReject = (id: string) => {
    setClaims((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: "rejected" as ClaimStatus, rejectionReason: "Manually rejected by billing specialist.", processedDate: new Date().toISOString().split("T")[0], processedBy: "Current User" }
          : c
      )
    );
  };

  const counts = {
    all: claims.length,
    submitted: claims.filter((c) => c.status === "submitted").length,
    under_review: claims.filter((c) => c.status === "under_review").length,
    approved: claims.filter((c) => c.status === "approved").length,
    rejected: claims.filter((c) => c.status === "rejected").length,
  };

  return (
    <div className="space-y-4">
      {/* Status Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: "All", value: "all", count: counts.all },
          { label: "Submitted", value: "submitted", count: counts.submitted },
          { label: "Under Review", value: "under_review", count: counts.under_review },
          { label: "Approved", value: "approved", count: counts.approved },
          { label: "Rejected", value: "rejected", count: counts.rejected },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
              statusFilter === tab.value
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-border hover:border-primary/40"
            )}
          >
            {tab.label}
            <span
              className={cn(
                "px-1.5 py-0.5 rounded-full text-[10px]",
                statusFilter === tab.value ? "bg-white/20 text-white" : "bg-secondary text-muted-foreground"
              )}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by claim number, patient, provider, scheme..."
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
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
        </div>
        {(currentUser?.role === "admin" || currentUser?.role === "billing" || currentUser?.role === "provider") && (
          <button
            onClick={() => setShowNewForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm rounded-md hover:bg-primary/90 transition-colors font-medium shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Claim
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50 border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Claim #</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Patient</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Provider</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Scheme</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Service Date</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Amount</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Approved</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((claim) => {
                const sc = getClaimStatusConfig(claim.status);
                return (
                  <tr key={claim.id} className="border-b border-border/60 last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-foreground font-semibold">{claim.claimNumber}</td>
                    <td className="px-4 py-3 text-foreground">{claim.patientName}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{claim.providerName}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{claim.medicalScheme}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(claim.serviceDate)}</td>
                    <td className="px-4 py-3 text-right font-medium text-foreground">{formatCurrency(claim.totalAmount)}</td>
                    <td className="px-4 py-3 text-right text-xs">
                      {claim.approvedAmount !== undefined ? (
                        <span className="text-emerald-600 font-medium">{formatCurrency(claim.approvedAmount)}</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={sc.label} className={sc.className} />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelected(claim)}
                        className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                        title="View claim"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 border-t border-border bg-secondary/20 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Showing {filtered.length} of {claims.length} claims
          </p>
          <p className="text-xs font-semibold text-foreground">
            Total: {formatCurrency(filtered.reduce((s, c) => s + c.totalAmount, 0))}
          </p>
        </div>
      </div>

      {selected && (
        <ClaimDetailModal
          claim={selected}
          onClose={() => setSelected(null)}
          onApprove={handleApprove}
          onReject={handleReject}
          canAdjudicate={canAdjudicate}
        />
      )}

      {showNewForm && (
        <NewClaimForm
          onClose={() => setShowNewForm(false)}
          onSubmit={(claim) => setClaims((prev) => [claim, ...prev])}
        />
      )}
    </div>
  );
}
