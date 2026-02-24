"use client";

import { useState } from "react";
import { Search, Plus, Eye, CheckCircle, XCircle, ChevronDown } from "lucide-react";
import { MOCK_PATIENTS } from "@/lib/data";
import { formatDate, cn } from "@/lib/utils";
import type { Patient } from "@/lib/types";

function PatientDetailModal({
  patient,
  onClose,
}: {
  patient: Patient;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-card border border-border rounded-xl shadow-xl w-full max-w-2xl mx-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              {patient.firstName} {patient.lastName}
            </h2>
            <p className="text-xs text-muted-foreground">Patient Record — ID: {patient.id}</p>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-lg leading-none"
          >
            ×
          </button>
        </div>
        <div className="p-5 space-y-5">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              Personal Information
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Field label="SA ID Number" value={patient.idNumber} mono />
              <Field label="Date of Birth" value={formatDate(patient.dateOfBirth)} />
              <Field label="Gender" value={patient.gender.replace("_", " ")} />
              <Field label="Phone" value={patient.phone} />
              <Field label="Email" value={patient.email} />
              <Field label="Province" value={patient.province} />
              <Field
                label="Address"
                value={`${patient.address}, ${patient.city}, ${patient.postalCode}`}
              />
            </div>
          </section>
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              Medical Aid Information
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Field label="Medical Scheme" value={patient.medicalScheme} />
              <Field label="Membership Number" value={patient.membershipNumber || "N/A"} mono />
              <Field label="Dependant Code" value={patient.dependantCode || "N/A"} />
              <Field label="Main Member" value={patient.mainMember ? "Yes" : "No"} />
            </div>
          </section>
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              POPIA Compliance
            </h3>
            <div className="flex items-center gap-2">
              {patient.popiaConsent ? (
                <CheckCircle className="w-4 h-4 text-emerald-500" />
              ) : (
                <XCircle className="w-4 h-4 text-red-500" />
              )}
              <span className="text-sm text-foreground">
                {patient.popiaConsent
                  ? `Consent obtained on ${formatDate(patient.popiaConsentDate!)}`
                  : "Consent NOT obtained — requires action"}
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <p className="text-[11px] text-muted-foreground mb-0.5">{label}</p>
      <p className={cn("text-sm text-foreground", mono && "font-mono")}>{value}</p>
    </div>
  );
}

export function PatientsView() {
  const [search, setSearch] = useState("");
  const [schemeFilter, setSchemeFilter] = useState("all");
  const [selected, setSelected] = useState<Patient | null>(null);

  const schemes = Array.from(new Set(MOCK_PATIENTS.map((p) => p.medicalScheme)));

  const filtered = MOCK_PATIENTS.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
      p.idNumber.includes(q) ||
      p.membershipNumber.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q);
    const matchScheme = schemeFilter === "all" || p.medicalScheme === schemeFilter;
    return matchSearch && matchScheme;
  });

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, ID number, membership number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-sm rounded-md border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <div className="relative">
          <select
            value={schemeFilter}
            onChange={(e) => setSchemeFilter(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2 text-sm rounded-md border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="all">All Schemes</option>
            {schemes.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm rounded-md hover:bg-primary/90 transition-colors font-medium shrink-0">
          <Plus className="w-4 h-4" />
          New Patient
        </button>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50 border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Patient</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">SA ID</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Medical Scheme</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Membership #</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Province</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">POPIA</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Enrolled</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((patient) => (
                <tr
                  key={patient.id}
                  className="border-b border-border/60 last:border-0 hover:bg-secondary/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-semibold shrink-0">
                        {patient.firstName[0]}{patient.lastName[0]}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{patient.firstName} {patient.lastName}</p>
                        <p className="text-[11px] text-muted-foreground">{patient.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-foreground">{patient.idNumber}</td>
                  <td className="px-4 py-3 text-foreground">{patient.medicalScheme}</td>
                  <td className="px-4 py-3 font-mono text-xs text-foreground">{patient.membershipNumber || "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{patient.province}</td>
                  <td className="px-4 py-3">
                    {patient.popiaConsent ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 text-xs font-medium">
                        <CheckCircle className="w-3 h-3" /> Consented
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-500 text-xs font-medium">
                        <XCircle className="w-3 h-3" /> Pending
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border",
                        patient.isActive
                          ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      )}
                    >
                      {patient.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(patient.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setSelected(patient)}
                      className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                      title="View patient"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 border-t border-border bg-secondary/20 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Showing {filtered.length} of {MOCK_PATIENTS.length} patients
          </p>
        </div>
      </div>

      {selected && (
        <PatientDetailModal patient={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
