"use client";

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, CartesianGrid, LineChart, Line, Legend,
} from "recharts";
import { Download, TrendingUp, TrendingDown } from "lucide-react";
import { MOCK_DASHBOARD_STATS } from "@/lib/data";
import { formatCurrency } from "@/lib/utils";

const COLORS = ["#3b5fd4", "#0ea5c8", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export function ReportsView() {
  const stats = MOCK_DASHBOARD_STATS;

  const claimsStatusData = stats.claimsByStatus.map((d) => ({
    ...d,
    fill: d.status === "Approved"
      ? "#10b981"
      : d.status === "Rejected"
      ? "#ef4444"
      : d.status === "Paid"
      ? "#0ea5c8"
      : d.status === "Pending"
      ? "#f59e0b"
      : "#3b5fd4",
  }));

  const approvalRate = Math.round(
    (stats.approvedClaims / stats.totalClaims) * 100
  );
  const rejectionRate = Math.round(
    (stats.rejectedClaims / stats.totalClaims) * 100
  );

  return (
    <div className="space-y-6">
      {/* Report Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Financial & Operational Reports</h2>
          <p className="text-xs text-muted-foreground">Period: August 2023 — February 2024 (YTD)</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border border-border bg-card text-foreground text-sm rounded-md hover:bg-secondary transition-colors font-medium">
          <Download className="w-4 h-4" />
          Export PDF
        </button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Claim Approval Rate",
            value: `${approvalRate}%`,
            icon: TrendingUp,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
          {
            label: "Rejection Rate",
            value: `${rejectionRate}%`,
            icon: TrendingDown,
            color: "text-red-500",
            bg: "bg-red-50",
          },
          {
            label: "Avg Claim Value",
            value: formatCurrency(stats.totalRevenue / stats.approvedClaims),
            icon: TrendingUp,
            color: "text-primary",
            bg: "bg-primary/10",
          },
          {
            label: "Collection Rate",
            value: "94.2%",
            icon: TrendingUp,
            color: "text-teal-600",
            bg: "bg-teal-50",
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-card border border-border rounded-lg p-4 flex items-center gap-3">
              <div className={`p-2 rounded-md ${kpi.bg}`}>
                <Icon className={`w-4 h-4 ${kpi.color}`} />
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">{kpi.label}</p>
                <p className={`text-lg font-bold ${kpi.color}`}>{kpi.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Revenue Trend */}
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground">Monthly Revenue Trend</h3>
            <p className="text-xs text-muted-foreground">Claims revenue and volume over 7 months</p>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={stats.revenueByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
              <YAxis
                yAxisId="rev"
                tick={{ fontSize: 10 }}
                stroke="var(--muted-foreground)"
                tickFormatter={(v) => `R${(v / 1000).toFixed(0)}k`}
              />
              <YAxis
                yAxisId="claims"
                orientation="right"
                tick={{ fontSize: 10 }}
                stroke="var(--muted-foreground)"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  fontSize: "12px",
                }}
                formatter={(value: number, name: string) => [
                  name === "revenue" ? formatCurrency(value) : value,
                  name === "revenue" ? "Revenue" : "Claims",
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: 11 }}
                formatter={(v) => (v === "revenue" ? "Revenue" : "Claims")}
              />
              <Line
                yAxisId="rev"
                type="monotone"
                dataKey="revenue"
                stroke="#3b5fd4"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                yAxisId="claims"
                type="monotone"
                dataKey="claims"
                stroke="#0ea5c8"
                strokeWidth={2}
                dot={{ r: 3 }}
                strokeDasharray="4 2"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Claims by Status */}
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground">Claims Distribution by Status</h3>
            <p className="text-xs text-muted-foreground">Count and value per adjudication outcome</p>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={claimsStatusData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="status" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
              <YAxis tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  fontSize: "12px",
                }}
                formatter={(value: number, name: string) => [
                  name === "amount" ? formatCurrency(value) : value,
                  name === "amount" ? "Amount" : "Claims",
                ]}
              />
              <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                {claimsStatusData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Claims by Scheme */}
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground">Revenue by Medical Scheme</h3>
            <p className="text-xs text-muted-foreground">Approved claim value per scheme</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={stats.claimsByScheme}
                dataKey="amount"
                nameKey="scheme"
                cx="50%"
                cy="50%"
                outerRadius={90}
                innerRadius={50}
                label={({ scheme, percent }) =>
                  percent > 0.08 ? `${(percent * 100).toFixed(0)}%` : ""
                }
                labelLine={false}
              >
                {stats.claimsByScheme.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number, name: string) => [formatCurrency(value), name]}
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  fontSize: "11px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-1.5">
            {stats.claimsByScheme.map((s, i) => (
              <div key={s.scheme} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-muted-foreground">{s.scheme}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-muted-foreground">{s.count} claims</span>
                  <span className="font-medium text-foreground w-24 text-right">{formatCurrency(s.amount)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Provider Performance */}
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground">Provider Performance Table</h3>
            <p className="text-xs text-muted-foreground">Top providers ranked by revenue YTD</p>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left pb-2 text-muted-foreground font-medium">Rank</th>
                <th className="text-left pb-2 text-muted-foreground font-medium">Provider</th>
                <th className="text-right pb-2 text-muted-foreground font-medium">Claims</th>
                <th className="text-right pb-2 text-muted-foreground font-medium">Revenue</th>
                <th className="text-right pb-2 text-muted-foreground font-medium">Avg Value</th>
              </tr>
            </thead>
            <tbody>
              {stats.topProviders.map((p, i) => (
                <tr key={p.name} className="border-b border-border/50 last:border-0">
                  <td className="py-2.5">
                    <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold inline-flex items-center justify-center">
                      {i + 1}
                    </span>
                  </td>
                  <td className="py-2.5 font-medium text-foreground">{p.name}</td>
                  <td className="py-2.5 text-right text-muted-foreground">{p.claims}</td>
                  <td className="py-2.5 text-right font-semibold text-foreground">{formatCurrency(p.amount)}</td>
                  <td className="py-2.5 text-right text-muted-foreground">
                    {formatCurrency(p.amount / p.claims)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Compliance note */}
          <div className="mt-4 p-3 bg-primary/5 border border-primary/20 rounded-lg">
            <p className="text-[11px] font-semibold text-primary">POPIA Compliance Note</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              All reports are generated in compliance with POPIA Section 19. Patient PII is pseudonymised in exported reports. Access logged under audit trail.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
