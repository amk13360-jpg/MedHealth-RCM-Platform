"use client";

import { AppShell } from "@/components/layout/app-shell";
import { AuditView } from "@/components/audit/audit-view";

export default function AuditPage() {
  return (
    <AppShell
      title="Audit Trail"
      subtitle="Immutable POPIA-compliant system event log — all access and actions recorded"
      moduleId="audit"
    >
      <AuditView />
    </AppShell>
  );
}
