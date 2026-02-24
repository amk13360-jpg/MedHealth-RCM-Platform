"use client";

import {
  FileText, CreditCard, Users, Stethoscope,
  TrendingUp, Clock, CheckCircle, XCircle,
  AlertTriangle, ShieldCheck, Activity, DollarSign,
  BarChart2, RefreshCw,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid,
} from "recharts";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  MOCK_DASHBOARD_STATS, MOCK_CLAIMS, MOCK_PAYMENTS,
  MOCK_AUDIT_LOGS, MOCK_PATIENTS,
} from "@/lib/data";
import { formatCurrency, formatDate, getClaimStatusConfig, getPaymentStatusConfig } from "@/lib/utils";
import { useAuth, ROLE_PERMISSIONS } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

const CHART_COLORS = ["#3b5fd4", "#0ea5c8", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

// ─── Shared chart tooltip style ──────────────────────────────────────────────
const tooltipStyle = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "6px",
  fontSize: "12px",
};

// ─── Admin / Billing — full RCM overview ─────────────────────────────────────
function AdminDashboard() {
  const stats = MOCK_DASHBOARD_STATS;
  const recentClaims = MOCK_CLAIMS.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Row 1 — Claims KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Claims" value={stats.totalClaims.toLocaleString()} subtitle="All time" icon={FileText} trend={{ value: "12.4%", positive: true }} iconClassName="bg-primary/10 text-primary" />
        <StatCard title="Pending Claims" value={stats.pendingClaims.toLocaleString()} subtitle="Awaiting adjudication" icon={Clock} iconClassName="bg-amber-100 text-amber-600" />
        <StatCard title="Approved Claims" value={stats.approvedClaims.toLocaleString()} subtitle="Fully adjudicated" icon={CheckCircle} trend={{ value: "8.3%", positive: true }} iconClassName="bg-emerald-100 text-emerald-600" />
        <StatCard title="Rejected Claims" value={stats.rejectedClaims.toLocaleString()} subtitle="Requires action" icon={XCircle} iconClassName="bg-red-100 text-red-600" />
      </div>
      {/* Row 2 — Revenue KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={formatCurrency(stats.totalRevenue)} subtitle="Approved & paid YTD" icon={TrendingUp} trend={{ value: "8.1%", positive: true }} iconClassName="bg-emerald-100 text-emerald-600" />
        <StatCard title="Pending Payments" value={formatCurrency(stats.pendingPayments)} subtitle="Awaiting disbursement" icon={CreditCard} iconClassName="bg-blue-100 text-blue-600" />
        <StatCard title="Active Patients" value={stats.activePatients.toLocaleString()} subtitle="Enrolled & POPIA-consented" icon={Users} trend={{ value: "3.2%", positive: true }} iconClassName="bg-indigo-100 text-indigo-600" />
        <StatCard title="Active Providers" value={stats.activeProviders.toLocaleString()} subtitle="Registered practitioners" icon={Stethoscope} iconClassName="bg-teal-100 text-teal-600" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground mb-0.5">Monthly Revenue Trend</h3>
          <p className="text-xs text-muted-foreground mb-4">Claims revenue over the last 7 months (ZAR)</p>
          <ResponsiveContainer width="100%" height={210}>
            <LineChart data={stats.revenueByMonth} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
              <YAxis tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" tickFormatter={(v) => `R${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: number) => [formatCurrency(v), "Revenue"]} contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="revenue" stroke="#3b5fd4" strokeWidth={2.5} dot={{ r: 3, fill: "#3b5fd4" }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground mb-0.5">Claims by Medical Scheme</h3>
          <p className="text-xs text-muted-foreground mb-3">Volume distribution</p>
          <ResponsiveContainer width="100%" height={175}>
            <PieChart>
              <Pie data={stats.claimsByScheme} dataKey="count" nameKey="scheme" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                {stats.claimsByScheme.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v: number, n: string) => [v, n]} contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-1 space-y-1">
            {stats.claimsByScheme.slice(0, 5).map((s, i) => (
              <div key={s.scheme} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: CHART_COLORS[i] }} />
                  <span className="text-muted-foreground truncate">{s.scheme}</span>
                </div>
                <span className="font-medium text-foreground tabular-nums">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground mb-0.5">Top Providers by Revenue</h3>
          <p className="text-xs text-muted-foreground mb-3">YTD billing performance</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={stats.topProviders} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <XAxis type="number" tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" tickFormatter={(v) => `R${(v / 1000).toFixed(0)}k`} />
              <YAxis type="category" dataKey="name" width={95} tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" tickFormatter={(v: string) => v.split(" ").slice(0, 2).join(" ")} />
              <Tooltip formatter={(v: number) => [formatCurrency(v), "Revenue"]} contentStyle={tooltipStyle} />
              <Bar dataKey="amount" fill="#0ea5c8" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="lg:col-span-2 bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground mb-0.5">Recent Claims</h3>
          <p className="text-xs text-muted-foreground mb-3">Latest claim activity across all providers</p>
          <RecentClaimsTable claims={recentClaims} />
        </div>
      </div>
    </div>
  );
}

// ─── Provider — their own claims & patients ───────────────────────────────────
function ProviderDashboard({ providerName }: { providerName: string }) {
  // Simulate: Dr. Johan van der Berg's claims (pr-001)
  const myClaims = MOCK_CLAIMS.filter((c) => c.providerName === providerName || c.providerId === "pr-001");
  const myPatients = MOCK_PATIENTS.slice(0, 5);

  const pendingCount   = myClaims.filter((c) => ["submitted", "under_review", "draft"].includes(c.status)).length;
  const approvedCount  = myClaims.filter((c) => c.status === "approved" || c.status === "paid").length;
  const rejectedCount  = myClaims.filter((c) => c.status === "rejected" || c.status === "appealed").length;
  const totalBilled    = myClaims.reduce((s, c) => s + c.totalAmount, 0);
  const totalApproved  = myClaims.reduce((s, c) => s + (c.approvedAmount ?? 0), 0);

  const claimStatusData = [
    { status: "Approved / Paid", count: approvedCount },
    { status: "Pending Review", count: pendingCount },
    { status: "Rejected / Appealed", count: rejectedCount },
  ];

  return (
    <div className="space-y-6">
      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-3">
        <Stethoscope className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-semibold text-emerald-800">Provider Portal — {providerName}</p>
          <p className="text-xs text-emerald-700 mt-0.5">
            Showing your practice's claims, patient activity and outstanding items.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="My Total Claims" value={myClaims.length.toString()} subtitle="All claim submissions" icon={FileText} iconClassName="bg-primary/10 text-primary" />
        <StatCard title="Pending Review" value={pendingCount.toString()} subtitle="Awaiting adjudication" icon={Clock} iconClassName="bg-amber-100 text-amber-600" />
        <StatCard title="Total Billed" value={formatCurrency(totalBilled)} subtitle="Gross claim value" icon={DollarSign} iconClassName="bg-blue-100 text-blue-600" />
        <StatCard title="Total Approved" value={formatCurrency(totalApproved)} subtitle="Approved for payment" icon={CheckCircle} trend={{ value: `${Math.round((totalApproved / totalBilled) * 100)}%`, positive: true }} iconClassName="bg-emerald-100 text-emerald-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground mb-0.5">Claim Status Overview</h3>
          <p className="text-xs text-muted-foreground mb-3">Your current claim pipeline</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={claimStatusData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="status" tick={{ fontSize: 9 }} stroke="var(--muted-foreground)" />
              <YAxis tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" fill="#3b5fd4" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="lg:col-span-2 bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground mb-0.5">My Recent Claims</h3>
          <p className="text-xs text-muted-foreground mb-3">Latest submissions from your practice</p>
          <RecentClaimsTable claims={myClaims.slice(0, 4)} />
        </div>
      </div>

      {/* Action required banner for rejected claims */}
      {rejectedCount > 0 && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-red-800">
              {rejectedCount} claim{rejectedCount > 1 ? "s" : ""} require attention
            </p>
            <p className="text-xs text-red-700 mt-0.5">
              Visit the Claims module to review rejection reasons and submit appeals.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Finance Officer — payments & reconciliation focus ───────────────────────
function FinanceDashboard() {
  const stats    = MOCK_DASHBOARD_STATS;
  const payments = MOCK_PAYMENTS;

  const completedAmt   = payments.filter((p) => p.status === "completed").reduce((s, p) => s + p.amount, 0);
  const pendingAmt     = payments.filter((p) => p.status === "pending" || p.status === "processing").reduce((s, p) => s + p.amount, 0);
  const reconciledAmt  = payments.filter((p) => p.reconciledAt).reduce((s, p) => s + p.amount, 0);
  const unreconciledCount = payments.filter((p) => p.status === "completed" && !p.reconciledAt).length;

  return (
    <div className="space-y-6">
      <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
        <DollarSign className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-semibold text-amber-800">Finance Officer Portal — Payments & Reconciliation</p>
          <p className="text-xs text-amber-700 mt-0.5">
            Monitor disbursements, outstanding reconciliations and revenue performance.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Payments Completed" value={formatCurrency(completedAmt)} subtitle="Disbursed to providers" icon={CheckCircle} iconClassName="bg-emerald-100 text-emerald-600" />
        <StatCard title="Pending Disbursement" value={formatCurrency(pendingAmt)} subtitle="Awaiting payment run" icon={Clock} iconClassName="bg-amber-100 text-amber-600" />
        <StatCard title="Reconciled" value={formatCurrency(reconciledAmt)} subtitle="Bank-confirmed EFTs" icon={RefreshCw} iconClassName="bg-teal-100 text-teal-600" />
        <StatCard title="Unreconciled" value={unreconciledCount.toString()} subtitle="Completed, not yet matched" icon={AlertTriangle} iconClassName="bg-red-100 text-red-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground mb-0.5">Monthly Revenue vs Claims</h3>
          <p className="text-xs text-muted-foreground mb-4">Financial throughput by month (ZAR)</p>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={stats.revenueByMonth} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
              <YAxis tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" tickFormatter={(v) => `R${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: number) => [formatCurrency(v), "Revenue"]} contentStyle={tooltipStyle} />
              <Bar dataKey="revenue" fill="#10b981" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground mb-1">Payment Queue</h3>
          <p className="text-xs text-muted-foreground mb-3">Current payment status breakdown</p>
          <div className="space-y-2">
            {payments.map((p) => {
              const sc = getPaymentStatusConfig(p.status);
              return (
                <div key={p.id} className="flex items-center justify-between text-xs py-1.5 border-b border-border/50 last:border-0">
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">{p.providerName.replace("Dr. ", "")}</p>
                    <p className="text-muted-foreground">{p.claimNumber}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0 ml-2">
                    <span className="font-semibold text-foreground">{formatCurrency(p.amount)}</span>
                    <StatusBadge label={sc.label} className={sc.className} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Compliance Auditor — audit trail & compliance focus ─────────────────────
function AuditorDashboard() {
  const stats    = MOCK_DASHBOARD_STATS;
  const logs     = MOCK_AUDIT_LOGS;
  const recentLogs = logs.slice(0, 6);

  const failedLogins  = logs.filter((l) => l.action === "LOGIN" && !l.success).length;
  const exportEvents  = logs.filter((l) => l.action === "EXPORT").length;
  const approvals     = logs.filter((l) => l.action === "APPROVE").length;
  const rejections    = logs.filter((l) => l.action === "REJECT").length;

  const complianceItems = [
    { label: "Patient POPIA consent captured",      status: "pass" },
    { label: "Audit log retention >12 months",       status: "pass" },
    { label: "MFA enabled for privileged roles",     status: "pass" },
    { label: "No unauthorised data exports",         status: exportEvents === 0 ? "pass" : "warn" },
    { label: "Failed login attempts monitored",      status: failedLogins === 0 ? "pass" : "warn" },
    { label: "Role-based access control enforced",   status: "pass" },
  ];

  return (
    <div className="space-y-6">
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-start gap-3">
        <ShieldCheck className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-semibold text-slate-800">Compliance Auditor Portal</p>
          <p className="text-xs text-slate-600 mt-0.5">
            Monitor system compliance, audit events and POPIA obligations.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Audit Events" value={logs.length.toString()} subtitle="Logged system actions" icon={Activity} iconClassName="bg-primary/10 text-primary" />
        <StatCard title="Failed Logins" value={failedLogins.toString()} subtitle="Security alerts" icon={AlertTriangle} iconClassName={failedLogins > 0 ? "bg-red-100 text-red-600" : "bg-emerald-100 text-emerald-600"} />
        <StatCard title="Data Exports" value={exportEvents.toString()} subtitle="POPIA-notifiable events" icon={BarChart2} iconClassName="bg-amber-100 text-amber-600" />
        <StatCard title="Claims Adjudicated" value={(approvals + rejections).toString()} subtitle={`${approvals} approved · ${rejections} rejected`} icon={CheckCircle} iconClassName="bg-teal-100 text-teal-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* POPIA Compliance Checklist */}
        <div className="bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground mb-0.5">POPIA Compliance Checklist</h3>
          <p className="text-xs text-muted-foreground mb-4">Section 19 — Security safeguards status</p>
          <div className="space-y-2">
            {complianceItems.map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-xs">
                <div className={cn(
                  "w-4 h-4 rounded-full flex items-center justify-center shrink-0",
                  item.status === "pass" ? "bg-emerald-100" : "bg-amber-100"
                )}>
                  {item.status === "pass"
                    ? <CheckCircle className="w-3 h-3 text-emerald-600" />
                    : <AlertTriangle className="w-3 h-3 text-amber-600" />
                  }
                </div>
                <span className={item.status === "pass" ? "text-foreground" : "text-amber-700 font-medium"}>
                  {item.label}
                </span>
                <span className={cn(
                  "ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded-full",
                  item.status === "pass"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                )}>
                  {item.status === "pass" ? "PASS" : "REVIEW"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Audit Events */}
        <div className="bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground mb-0.5">Recent Audit Events</h3>
          <p className="text-xs text-muted-foreground mb-3">Latest system activity</p>
          <div className="space-y-2">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-2.5 text-xs py-1.5 border-b border-border/50 last:border-0">
                <div className={cn(
                  "mt-0.5 w-1.5 h-1.5 rounded-full shrink-0",
                  log.success ? "bg-emerald-500" : "bg-red-500"
                )} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground">{log.userName}</p>
                  <p className="text-muted-foreground truncate">
                    {log.action} · {log.resource} · {log.ipAddress}
                  </p>
                </div>
                <span className="text-muted-foreground shrink-0 text-[10px]">
                  {new Date(log.timestamp).toLocaleDateString("en-ZA", { month: "short", day: "numeric" })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scheme revenue chart — auditors can see financial distribution */}
      <div className="bg-card border border-border rounded-lg p-5">
        <h3 className="text-sm font-semibold text-foreground mb-0.5">Revenue Distribution by Medical Scheme</h3>
        <p className="text-xs text-muted-foreground mb-4">Compliance visibility into billing concentration risk</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={stats.claimsByScheme} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="scheme" tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
            <YAxis tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" tickFormatter={(v) => `R${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(v: number) => [formatCurrency(v), "Revenue"]} contentStyle={tooltipStyle} />
            <Bar dataKey="amount" fill="#6366f1" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ─── Shared recent claims table ───────────────────────────────────────────────
function RecentClaimsTable({ claims }: { claims: typeof MOCK_CLAIMS }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left pb-2 text-muted-foreground font-medium">Claim #</th>
            <th className="text-left pb-2 text-muted-foreground font-medium">Patient</th>
            <th className="text-left pb-2 text-muted-foreground font-medium hidden md:table-cell">Provider</th>
            <th className="text-right pb-2 text-muted-foreground font-medium">Amount</th>
            <th className="text-left pb-2 text-muted-foreground font-medium pl-3">Status</th>
            <th className="text-left pb-2 text-muted-foreground font-medium hidden sm:table-cell">Date</th>
          </tr>
        </thead>
        <tbody>
          {claims.map((claim) => {
            const sc = getClaimStatusConfig(claim.status);
            return (
              <tr key={claim.id} className="border-b border-border/50 last:border-0">
                <td className="py-2.5 font-mono text-foreground">{claim.claimNumber}</td>
                <td className="py-2.5 text-foreground">{claim.patientName}</td>
                <td className="py-2.5 text-muted-foreground hidden md:table-cell max-w-[130px] truncate">{claim.providerName}</td>
                <td className="py-2.5 text-right font-medium text-foreground tabular-nums">{formatCurrency(claim.totalAmount)}</td>
                <td className="py-2.5 pl-3">
                  <StatusBadge label={sc.label} className={sc.className} />
                </td>
                <td className="py-2.5 text-muted-foreground hidden sm:table-cell">{formatDate(claim.submittedDate)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── Root — role router ───────────────────────────────────────────────────────
export function DashboardView() {
  const { currentUser } = useAuth();

  if (!currentUser) return null;

  const roleLabel = ROLE_PERMISSIONS[currentUser.role].label;

  return (
    <div className="space-y-2">
      {/* Role context banner */}
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-muted-foreground">
          Logged in as <span className="font-semibold text-foreground">{currentUser.name}</span>
          {" "}·{" "}
          <span className="font-semibold text-primary">{roleLabel}</span>
        </p>
        <span className="text-[10px] text-muted-foreground">
          {new Date().toLocaleDateString("en-ZA", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </span>
      </div>

      {/* Role-specific dashboard */}
      {(currentUser.role === "admin" || currentUser.role === "billing") && <AdminDashboard />}
      {currentUser.role === "provider" && (
        <ProviderDashboard providerName={currentUser.name} />
      )}
      {currentUser.role === "finance" && <FinanceDashboard />}
      {currentUser.role === "auditor" && <AuditorDashboard />}
    </div>
  );
}
