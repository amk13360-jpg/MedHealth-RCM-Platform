"use client";

import { useState } from "react";
import { X, Plus, Trash2, AlertCircle } from "lucide-react";
import { MOCK_PATIENTS, MOCK_PROVIDERS } from "@/lib/data";
import { formatCurrency, cn } from "@/lib/utils";
import type { Claim, ClaimLineItem } from "@/lib/types";

const ICD10_SUGGESTIONS = [
  { code: "I10",   desc: "Essential (primary) hypertension" },
  { code: "I25.1", desc: "Atherosclerotic heart disease of native coronary artery" },
  { code: "J18.9", desc: "Pneumonia, unspecified organism" },
  { code: "K29.7", desc: "Gastritis, unspecified" },
  { code: "M54.5", desc: "Low back pain" },
  { code: "M23.2", desc: "Derangement of meniscus due to old tear or injury" },
  { code: "R51",   desc: "Headache" },
  { code: "G43.9", desc: "Migraine, unspecified" },
  { code: "E11.9", desc: "Type 2 diabetes mellitus without complications" },
  { code: "J45.9", desc: "Asthma, unspecified" },
];

interface NewClaimFormProps {
  onClose: () => void;
  onSubmit: (claim: Claim) => void;
}

interface LineItemForm {
  id: string;
  icd10Code: string;
  icd10Description: string;
  nappiCode: string;
  description: string;
  quantity: string;
  unitPrice: string;
}

function generateClaimNumber() {
  const now = new Date();
  const seq = String(Math.floor(Math.random() * 9000) + 1000);
  return `CLM-${now.getFullYear()}-00${seq}`;
}

function generateId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function NewClaimForm({ onClose, onSubmit }: NewClaimFormProps) {
  const [patientId, setPatientId] = useState("");
  const [providerId, setProviderId] = useState("");
  const [serviceDate, setServiceDate] = useState(new Date().toISOString().split("T")[0]);
  const [authorisation, setAuthorisation] = useState("");
  const [notes, setNotes] = useState("");
  const [lineItems, setLineItems] = useState<LineItemForm[]>([
    {
      id: generateId("li"),
      icd10Code: "",
      icd10Description: "",
      nappiCode: "",
      description: "",
      quantity: "1",
      unitPrice: "",
    },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedPatient = MOCK_PATIENTS.find((p) => p.id === patientId);
  const selectedProvider = MOCK_PROVIDERS.find((p) => p.id === providerId);

  const addLineItem = () => {
    setLineItems((prev) => [
      ...prev,
      {
        id: generateId("li"),
        icd10Code: "",
        icd10Description: "",
        nappiCode: "",
        description: "",
        quantity: "1",
        unitPrice: "",
      },
    ]);
  };

  const removeLineItem = (id: string) => {
    setLineItems((prev) => prev.filter((li) => li.id !== id));
  };

  const updateLineItem = (id: string, field: keyof LineItemForm, value: string) => {
    setLineItems((prev) =>
      prev.map((li) => {
        if (li.id !== id) return li;
        const updated = { ...li, [field]: value };
        if (field === "icd10Code") {
          const match = ICD10_SUGGESTIONS.find((s) => s.code === value);
          if (match) updated.icd10Description = match.desc;
        }
        return updated;
      })
    );
  };

  const total = lineItems.reduce((sum, li) => {
    const qty = parseFloat(li.quantity) || 0;
    const price = parseFloat(li.unitPrice) || 0;
    return sum + qty * price;
  }, 0);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!patientId) newErrors.patientId = "Patient is required";
    if (!providerId) newErrors.providerId = "Provider is required";
    if (!serviceDate) newErrors.serviceDate = "Service date is required";
    if (lineItems.length === 0) newErrors.lineItems = "At least one line item is required";
    lineItems.forEach((li, i) => {
      if (!li.icd10Code) newErrors[`li_icd_${i}`] = "ICD-10 code required";
      if (!li.description) newErrors[`li_desc_${i}`] = "Description required";
      if (!li.unitPrice || parseFloat(li.unitPrice) <= 0)
        newErrors[`li_price_${i}`] = "Valid price required";
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const patient = MOCK_PATIENTS.find((p) => p.id === patientId)!;
    const provider = MOCK_PROVIDERS.find((p) => p.id === providerId)!;

    const builtLineItems: ClaimLineItem[] = lineItems.map((li) => ({
      id: li.id,
      icd10Code: li.icd10Code,
      icd10Description: li.icd10Description,
      nappiCode: li.nappiCode || undefined,
      description: li.description,
      quantity: parseFloat(li.quantity) || 1,
      unitPrice: parseFloat(li.unitPrice),
      totalPrice: (parseFloat(li.quantity) || 1) * parseFloat(li.unitPrice),
    }));

    const claim: Claim = {
      id: generateId("c"),
      claimNumber: generateClaimNumber(),
      patientId,
      patientName: `${patient.firstName} ${patient.lastName}`,
      providerId,
      providerName: provider.name,
      medicalScheme: patient.medicalScheme,
      membershipNumber: patient.membershipNumber,
      serviceDate,
      submittedDate: new Date().toISOString().split("T")[0],
      status: "submitted",
      lineItems: builtLineItems,
      totalAmount: total,
      authorisationNumber: authorisation || undefined,
      notes: notes || undefined,
    };

    onSubmit(claim);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border sticky top-0 bg-card z-10">
          <div>
            <h2 className="text-base font-semibold text-foreground">New Claim</h2>
            <p className="text-xs text-muted-foreground">Submit a new medical claim for adjudication</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Patient & Provider */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">
                Patient <span className="text-red-500">*</span>
              </label>
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className={cn(
                  "w-full pl-3 pr-8 py-2 text-sm rounded-md border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring",
                  errors.patientId ? "border-red-400" : "border-border"
                )}
              >
                <option value="">Select patient...</option>
                {MOCK_PATIENTS.filter((p) => p.isActive).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.firstName} {p.lastName} — {p.medicalScheme}
                  </option>
                ))}
              </select>
              {errors.patientId && (
                <p className="text-[11px] text-red-500 mt-1">{errors.patientId}</p>
              )}
              {selectedPatient && (
                <p className="text-[11px] text-muted-foreground mt-1">
                  ID: {selectedPatient.idNumber} · Membership: {selectedPatient.membershipNumber || "N/A"}
                  {!selectedPatient.popiaConsent && (
                    <span className="ml-2 text-amber-600 font-medium">POPIA consent missing</span>
                  )}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">
                Healthcare Provider <span className="text-red-500">*</span>
              </label>
              <select
                value={providerId}
                onChange={(e) => setProviderId(e.target.value)}
                className={cn(
                  "w-full pl-3 pr-8 py-2 text-sm rounded-md border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring",
                  errors.providerId ? "border-red-400" : "border-border"
                )}
              >
                <option value="">Select provider...</option>
                {MOCK_PROVIDERS.filter((p) => p.isActive).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.specialty}
                  </option>
                ))}
              </select>
              {errors.providerId && (
                <p className="text-[11px] text-red-500 mt-1">{errors.providerId}</p>
              )}
              {selectedProvider && (
                <p className="text-[11px] text-muted-foreground mt-1">
                  HPCSA: {selectedProvider.hpcsaNumber} · Practice: {selectedProvider.practiceNumber}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">
                Service Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={serviceDate}
                onChange={(e) => setServiceDate(e.target.value)}
                className={cn(
                  "w-full px-3 py-2 text-sm rounded-md border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring",
                  errors.serviceDate ? "border-red-400" : "border-border"
                )}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">
                Authorisation Number
              </label>
              <input
                type="text"
                value={authorisation}
                onChange={(e) => setAuthorisation(e.target.value)}
                placeholder="e.g. AUTH-DH-12345"
                className="w-full px-3 py-2 text-sm rounded-md border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
          </div>

          {/* POPIA Warning */}
          {selectedPatient && !selectedPatient.popiaConsent && (
            <div className="flex items-start gap-2.5 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-amber-800">POPIA Consent Required</p>
                <p className="text-xs text-amber-700 mt-0.5">
                  This patient has not provided POPIA consent. Processing personal information without consent may constitute a POPIA violation. Obtain written consent before submitting.
                </p>
              </div>
            </div>
          )}

          {/* Line Items */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Claim Line Items <span className="text-red-500">*</span>
              </h3>
              <button
                onClick={addLineItem}
                className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 font-medium"
              >
                <Plus className="w-3.5 h-3.5" /> Add Line Item
              </button>
            </div>

            <div className="space-y-3">
              {lineItems.map((li, i) => (
                <div key={li.id} className="border border-border rounded-lg p-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">Line {i + 1}</span>
                    {lineItems.length > 1 && (
                      <button
                        onClick={() => removeLineItem(li.id)}
                        className="text-red-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                        ICD-10 Code <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={li.icd10Code}
                        onChange={(e) => updateLineItem(li.id, "icd10Code", e.target.value)}
                        className={cn(
                          "w-full pl-2 pr-6 py-1.5 text-xs rounded border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring",
                          errors[`li_icd_${i}`] ? "border-red-400" : "border-border"
                        )}
                      >
                        <option value="">Select code...</option>
                        {ICD10_SUGGESTIONS.map((s) => (
                          <option key={s.code} value={s.code}>{s.code} — {s.desc.slice(0, 30)}...</option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                        Description <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={li.description}
                        onChange={(e) => updateLineItem(li.id, "description", e.target.value)}
                        placeholder="Procedure or service description"
                        className={cn(
                          "w-full px-2 py-1.5 text-xs rounded border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring",
                          errors[`li_desc_${i}`] ? "border-red-400" : "border-border"
                        )}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                        NAPPI Code
                      </label>
                      <input
                        type="text"
                        value={li.nappiCode}
                        onChange={(e) => updateLineItem(li.id, "nappiCode", e.target.value)}
                        placeholder="Optional"
                        className="w-full px-2 py-1.5 text-xs rounded border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-muted-foreground mb-1">Qty</label>
                      <input
                        type="number"
                        min="1"
                        value={li.quantity}
                        onChange={(e) => updateLineItem(li.id, "quantity", e.target.value)}
                        className="w-full px-2 py-1.5 text-xs rounded border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                        Unit Price (R) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={li.unitPrice}
                        onChange={(e) => updateLineItem(li.id, "unitPrice", e.target.value)}
                        placeholder="0.00"
                        className={cn(
                          "w-full px-2 py-1.5 text-xs rounded border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring",
                          errors[`li_price_${i}`] ? "border-red-400" : "border-border"
                        )}
                      />
                    </div>
                    <div className="flex items-end">
                      <div className="w-full px-2 py-1.5 text-xs font-semibold text-foreground bg-secondary rounded border border-border text-right">
                        {formatCurrency((parseFloat(li.quantity) || 0) * (parseFloat(li.unitPrice) || 0))}
                      </div>
                    </div>
                  </div>
                  {li.icd10Description && (
                    <p className="text-[11px] text-muted-foreground italic">
                      ICD-10: {li.icd10Description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional clinical notes or instructions..."
              rows={3}
              className="w-full px-3 py-2 text-sm rounded-md border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
            />
          </div>

          {/* Total & Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-border">
            <div>
              <p className="text-xs text-muted-foreground">Total Claim Amount</p>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(total)}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-muted-foreground border border-border rounded-md hover:bg-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="px-5 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
              >
                Submit Claim
              </button>
            </div>
          </div>

          {Object.keys(errors).length > 0 && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <p className="text-xs text-red-700">
                Please correct the highlighted fields before submitting.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
