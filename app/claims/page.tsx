"use client";

import { AppShell } from "@/components/layout/app-shell";
import { ClaimsView } from "@/components/claims/claims-view";

export default function ClaimsPage() {
  return (
    <AppShell
      title="Claims Management"
      subtitle="Submit, review, adjudicate and track medical claims"
      moduleId="claims"
    >
      <ClaimsView />
    </AppShell>
  );
}
