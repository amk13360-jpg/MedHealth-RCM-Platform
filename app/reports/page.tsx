"use client";

import { AppShell } from "@/components/layout/app-shell";
import { ReportsView } from "@/components/reports/reports-view";

export default function ReportsPage() {
  return (
    <AppShell
      title="Reports & Analytics"
      subtitle="Financial reports, operational metrics and POPIA-compliant data exports"
      moduleId="reports"
    >
      <ReportsView />
    </AppShell>
  );
}
