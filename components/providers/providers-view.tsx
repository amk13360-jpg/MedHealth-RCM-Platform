"use client";

import { useState } from "react";
import { Search, Plus, Eye, MapPin, Phone, Building2 } from "lucide-react";
import { MOCK_PROVIDERS } from "@/lib/data";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import type { Provider } from "@/lib/types";

function ProviderDetailModal({
  provider,
  onClose,
}: {
  provider: Provider;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-card border border-border rounded-xl shadow-xl w-full max-w-2xl mx-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <h2 className="text-base font-semibold text-foreground">{provider.name}</h2>
            <p className="text-xs text-muted-foreground">{provider.practiceName} · {provider.specialty}</p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-lg">×</button>
        </div>
        <div className="p-5 space-y-5">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Practice Details</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Field label="HPCSA Number" value={provider.hpcsaNumber} mono />
              <Field label="Practice Number" value={provider.practiceNumber} mono />
              <Field label="Specialty" value={provider.specialty} />
              <Field label="VAT Number" value={provider.vatNumber ?? "Not registered"} mono />
              <Field label="Phone" value={provider.phone} />
              <Field label="Email" value={provider.email} />
              <Field label="Address" value={`${provider.address}, ${provider.city}, ${provider.province}`} />
            </div>
          </section>
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Banking Details</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Field label="Bank" value={provider.bankName} />
              <Field label="Account Number" value={provider.accountNumber} mono />
              <Field label="Branch Code" value={provider.branchCode} mono />
            </div>
          </section>
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Billing Summary</h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-secondary/60 rounded-lg p-3 text-center">
                <p className="text-2xl font-semibold text-foreground">{provider.totalClaims}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Total Claims</p>
              </div>
              <div className="bg-secondary/60 rounded-lg p-3 text-center">
                <p className="text-lg font-semibold text-foreground">{formatCurrency(provider.totalPaid)}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Total Paid</p>
              </div>
              <div className="bg-secondary/60 rounded-lg p-3 text-center">
                <p className="text-lg font-semibold text-foreground">
                  {formatCurrency(provider.totalPaid / Math.max(provider.totalClaims, 1))}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Avg per Claim</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-[11px] text-muted-foreground mb-0.5">{label}</p>
      <p className={cn("text-sm text-foreground", mono && "font-mono")}>{value}</p>
    </div>
  );
}

export function ProvidersView() {
  const [search, setSearch] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("all");
  const [selected, setSelected] = useState<Provider | null>(null);

  const specialties = Array.from(new Set(MOCK_PROVIDERS.map((p) => p.specialty)));

  const filtered = MOCK_PROVIDERS.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.practiceName.toLowerCase().includes(q) ||
      p.hpcsaNumber.toLowerCase().includes(q) ||
      p.practiceNumber.toLowerCase().includes(q);
    const matchSpecialty = specialtyFilter === "all" || p.specialty === specialtyFilter;
    return matchSearch && matchSpecialty;
  });

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, HPCSA number, practice number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-sm rounded-md border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <select
          value={specialtyFilter}
          onChange={(e) => setSpecialtyFilter(e.target.value)}
          className="pl-3 pr-8 py-2 text-sm rounded-md border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="all">All Specialties</option>
          {specialties.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm rounded-md hover:bg-primary/90 transition-colors font-medium shrink-0">
          <Plus className="w-4 h-4" />
          New Provider
        </button>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((provider) => (
          <div
            key={provider.id}
            className="bg-card border border-border rounded-lg p-4 flex flex-col gap-3 hover:border-primary/40 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold shrink-0">
                  {provider.name.split(" ").filter((w) => !["Dr.", "Prof."].includes(w)).map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{provider.name}</p>
                  <p className="text-xs text-muted-foreground">{provider.specialty}</p>
                </div>
              </div>
              <span
                className={cn(
                  "inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border",
                  provider.isActive
                    ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                )}
              >
                {provider.isActive ? "Active" : "Inactive"}
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 shrink-0" />
                <span>{provider.practiceName}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{provider.city}, {provider.province}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span>{provider.phone}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-border grid grid-cols-2 gap-2">
              <div>
                <p className="text-[10px] text-muted-foreground">HPCSA</p>
                <p className="text-xs font-mono text-foreground">{provider.hpcsaNumber}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">Total Paid</p>
                <p className="text-xs font-semibold text-foreground">{formatCurrency(provider.totalPaid)}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">Total Claims</p>
                <p className="text-xs text-foreground">{provider.totalClaims}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">Registered</p>
                <p className="text-xs text-foreground">{formatDate(provider.createdAt)}</p>
              </div>
            </div>

            <button
              onClick={() => setSelected(provider)}
              className="flex items-center justify-center gap-1.5 w-full py-1.5 text-xs text-muted-foreground hover:text-foreground border border-border rounded-md hover:bg-secondary transition-colors"
            >
              <Eye className="w-3.5 h-3.5" /> View Details
            </button>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Showing {filtered.length} of {MOCK_PROVIDERS.length} providers
      </p>

      {selected && (
        <ProviderDetailModal provider={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
