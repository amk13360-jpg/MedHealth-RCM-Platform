"use client";

import { useState } from "react";
import {
  Shield,
  Bell,
  Database,
  Key,
  Globe,
  CheckCircle,
  AlertCircle,
  ChevronRight,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth, ROLE_PERMISSIONS } from "@/lib/auth-context";

const SECTIONS = [
  { id: "security",       label: "Security & MFA",       icon: Shield },
  { id: "notifications",  label: "Notifications",         icon: Bell },
  { id: "database",       label: "Database & Storage",    icon: Database },
  { id: "api",            label: "API & Integrations",    icon: Globe },
  { id: "compliance",     label: "POPIA Compliance",      icon: Lock },
];

export function SettingsView() {
  const { currentUser } = useAuth();
  const [activeSection, setActiveSection] = useState("security");
  const [showApiKey, setShowApiKey] = useState(false);
  const [mfaEnabled, setMfaEnabled] = useState(currentUser?.mfaEnabled ?? false);
  const [sessionTimeout, setSessionTimeout] = useState("30");
  const [notifyClaims, setNotifyClaims] = useState(true);
  const [notifyPayments, setNotifyPayments] = useState(true);
  const [notifyAudit, setNotifyAudit] = useState(false);
  const [retentionPeriod, setRetentionPeriod] = useState("5");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="flex gap-6">
      {/* Sidebar */}
      <div className="w-52 shrink-0">
        <nav className="space-y-0.5">
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={cn(
                  "flex items-center gap-2.5 w-full px-3 py-2.5 rounded-md text-sm text-left transition-colors",
                  activeSection === s.id
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1">{s.label}</span>
                <ChevronRight
                  className={cn(
                    "w-3 h-3 transition-opacity",
                    activeSection === s.id ? "opacity-60" : "opacity-0"
                  )}
                />
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {saved && (
          <div className="flex items-center gap-2 p-3 mb-4 bg-emerald-50 border border-emerald-200 rounded-lg">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <p className="text-sm text-emerald-700 font-medium">Settings saved successfully.</p>
          </div>
        )}

        {/* ─── Security ─── */}
        {activeSection === "security" && (
          <div className="space-y-6">
            <SectionHeader
              title="Security & Multi-Factor Authentication"
              description="Configure authentication requirements, session management and access controls."
            />
            <SettingCard>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Multi-Factor Authentication (MFA)</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Require TOTP or SMS verification on login. Recommended for all roles.
                  </p>
                </div>
                <Toggle enabled={mfaEnabled} onChange={setMfaEnabled} />
              </div>
            </SettingCard>

            <SettingCard>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-foreground">Session Timeout</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Automatically log out inactive users after this period (minutes).
                  </p>
                </div>
                <select
                  value={sessionTimeout}
                  onChange={(e) => setSessionTimeout(e.target.value)}
                  className="w-48 pl-3 pr-8 py-2 text-sm rounded-md border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="120">2 hours</option>
                  <option value="480">8 hours (shift)</option>
                </select>
              </div>
            </SettingCard>

            <SettingCard>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-foreground">Role-Based Access Control</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Current module permissions per role.
                  </p>
                </div>
                <div className="space-y-2">
                  {Object.entries(ROLE_PERMISSIONS).map(([role, config]) => (
                    <div key={role} className="flex items-start gap-3">
                      <span className={cn("px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 mt-0.5", config.color)}>
                        {config.label}
                      </span>
                      <p className="text-xs text-muted-foreground">
                        {config.canAccessModules.join(", ")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </SettingCard>

            <SettingCard>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-foreground">Password Policy</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Enforced password requirements for all system users.
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  {[
                    "Minimum 12 characters",
                    "At least one uppercase letter",
                    "At least one number",
                    "At least one special character",
                    "Password expiry: 90 days",
                    "No reuse of last 12 passwords",
                  ].map((rule) => (
                    <li key={rule} className="flex items-center gap-2">
                      <CheckCircle className="w-3 h-3 text-emerald-500 shrink-0" />
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>
            </SettingCard>
          </div>
        )}

        {/* ─── Notifications ─── */}
        {activeSection === "notifications" && (
          <div className="space-y-6">
            <SectionHeader
              title="Notification Preferences"
              description="Configure which system events trigger email or in-app notifications."
            />
            <SettingCard>
              <div className="space-y-4">
                {[
                  {
                    label: "Claims Activity",
                    description: "New submissions, approvals, rejections and appeals",
                    value: notifyClaims,
                    onChange: setNotifyClaims,
                  },
                  {
                    label: "Payment Events",
                    description: "EFT disbursements, reconciliation and failed payments",
                    value: notifyPayments,
                    onChange: setNotifyPayments,
                  },
                  {
                    label: "Audit Alerts",
                    description: "Failed login attempts and suspicious access patterns",
                    value: notifyAudit,
                    onChange: setNotifyAudit,
                  },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between py-1">
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    <Toggle enabled={item.value} onChange={item.onChange} />
                  </div>
                ))}
              </div>
            </SettingCard>
          </div>
        )}

        {/* ─── Database ─── */}
        {activeSection === "database" && (
          <div className="space-y-6">
            <SectionHeader
              title="Database & Storage Configuration"
              description="MySQL connection status, encryption settings and backup configuration."
            />
            <SettingCard>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-sm font-semibold text-emerald-700">MySQL Database — Connected</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <InfoField label="Engine" value="MySQL 8.0" />
                  <InfoField label="Host" value="db.medhealth.co.za" />
                  <InfoField label="Port" value="3306" />
                  <InfoField label="Database" value="medhealth_rcm" />
                  <InfoField label="Charset" value="utf8mb4_unicode_ci" />
                  <InfoField label="Encryption" value="AES-256 at rest" />
                  <InfoField label="Backups" value="Daily + WAL continuous" />
                  <InfoField label="Replication" value="Multi-AZ active-standby" />
                </div>
              </div>
            </SettingCard>
            <SettingCard>
              <div className="space-y-3">
                <p className="text-sm font-medium text-foreground">POPIA Data Retention Period</p>
                <p className="text-xs text-muted-foreground">
                  Medical records and audit logs are retained for this period before secure deletion.
                </p>
                <select
                  value={retentionPeriod}
                  onChange={(e) => setRetentionPeriod(e.target.value)}
                  className="w-48 pl-3 pr-8 py-2 text-sm rounded-md border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="5">5 years (POPIA minimum)</option>
                  <option value="7">7 years (recommended)</option>
                  <option value="10">10 years (extended)</option>
                </select>
              </div>
            </SettingCard>
          </div>
        )}

        {/* ─── API ─── */}
        {activeSection === "api" && (
          <div className="space-y-6">
            <SectionHeader
              title="API Keys & External Integrations"
              description="Manage API credentials for medical scheme integrations and third-party services."
            />
            <SettingCard>
              <div className="space-y-3">
                <p className="text-sm font-medium text-foreground">Platform API Key</p>
                <p className="text-xs text-muted-foreground">
                  Used by external systems to authenticate with the MedHealthRCM API (REST + HL7 FHIR).
                </p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-secondary rounded-md border border-border font-mono text-xs text-foreground">
                    {showApiKey ? "mh_live_sk_7f2a9b4c3d1e8f6a5b2c9d4e7f1a3b6c" : "mh_live_sk_••••••••••••••••••••••••••••••••"}
                  </div>
                  <button
                    onClick={() => setShowApiKey((v) => !v)}
                    className="p-2 rounded-md border border-border hover:bg-secondary text-muted-foreground"
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </SettingCard>

            <SettingCard>
              <div className="space-y-3">
                <p className="text-sm font-medium text-foreground">Medical Scheme Integrations</p>
                <div className="space-y-2">
                  {[
                    { name: "Discovery Health API", status: "connected", endpoint: "api.discovery.co.za" },
                    { name: "Momentum Health API", status: "connected", endpoint: "api.momentum.co.za" },
                    { name: "Bonitas API", status: "connected", endpoint: "api.bonitas.co.za" },
                    { name: "Medshield API", status: "pending", endpoint: "api.medshield.co.za" },
                    { name: "HPCSA Verification API", status: "connected", endpoint: "verify.hpcsa.co.za" },
                    { name: "SARS e-filing API", status: "not_configured", endpoint: "—" },
                  ].map((integration) => (
                    <div key={integration.name} className="flex items-center justify-between py-1.5 border-b border-border/50 last:border-0">
                      <div>
                        <p className="text-xs font-medium text-foreground">{integration.name}</p>
                        <p className="text-[11px] font-mono text-muted-foreground">{integration.endpoint}</p>
                      </div>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border",
                          integration.status === "connected"
                            ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                            : integration.status === "pending"
                            ? "bg-amber-100 text-amber-700 border-amber-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        )}
                      >
                        {integration.status === "connected" && <CheckCircle className="w-2.5 h-2.5" />}
                        {integration.status === "pending" && <AlertCircle className="w-2.5 h-2.5" />}
                        {integration.status.replace("_", " ")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </SettingCard>
          </div>
        )}

        {/* ─── Compliance ─── */}
        {activeSection === "compliance" && (
          <div className="space-y-6">
            <SectionHeader
              title="POPIA Compliance Configuration"
              description="South African Protection of Personal Information Act compliance settings and controls."
            />
            <SettingCard>
              <div className="space-y-3">
                <p className="text-sm font-semibold text-foreground">Compliance Status</p>
                <div className="space-y-2">
                  {[
                    { label: "POPIA Section 19 — Security safeguards", status: "compliant" },
                    { label: "POPIA Section 22 — Notification of security compromise", status: "compliant" },
                    { label: "POPIA Section 11 — Lawful processing of personal information", status: "compliant" },
                    { label: "Medical Schemes Act (Act 131 of 1998)", status: "compliant" },
                    { label: "ICD-10 coding validation on all claims", status: "compliant" },
                    { label: "HPCSA practice number verification", status: "compliant" },
                    { label: "Data Subject Access Request (DSAR) workflow", status: "pending" },
                    { label: "Privacy Impact Assessment (PIA) — Annual review", status: "pending" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-3 py-1.5 border-b border-border/50 last:border-0">
                      {item.status === "compliant" ? (
                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                      )}
                      <p className="text-xs text-foreground">{item.label}</p>
                      <span
                        className={cn(
                          "ml-auto inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border shrink-0",
                          item.status === "compliant"
                            ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                            : "bg-amber-100 text-amber-700 border-amber-200"
                        )}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </SettingCard>
            <SettingCard>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-primary" />
                  <p className="text-sm font-semibold text-foreground">Information Officer</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <InfoField label="Name" value="Thabo Nkosi" />
                  <InfoField label="Role" value="Administrator" />
                  <InfoField label="Email" value="thabo.nkosi@medhealth.co.za" />
                  <InfoField label="Registration #" value="IO-ZA-2023-00142" />
                </div>
              </div>
            </SettingCard>
          </div>
        )}

        {/* Save Button */}
        <div className="flex justify-end pt-4">
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary/90 transition-colors"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="border-b border-border pb-4">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      <p className="text-xs text-muted-foreground mt-1">{description}</p>
    </div>
  );
}

function SettingCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-lg p-4">
      {children}
    </div>
  );
}

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={cn(
        "relative inline-flex w-10 h-5 rounded-full transition-colors shrink-0",
        enabled ? "bg-primary" : "bg-border"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform",
          enabled && "translate-x-5"
        )}
      />
    </button>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className="font-medium text-foreground mt-0.5">{value}</p>
    </div>
  );
}
