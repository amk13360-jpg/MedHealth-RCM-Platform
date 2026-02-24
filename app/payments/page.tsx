"use client";

import { AppShell } from "@/components/layout/app-shell";
import { PaymentsView } from "@/components/payments/payments-view";

export default function PaymentsPage() {
  return (
    <AppShell
      title="Payments & Reconciliation"
      subtitle="Manage EFT disbursements, track payment status and reconcile accounts"
      moduleId="payments"
    >
      <PaymentsView />
    </AppShell>
  );
}
