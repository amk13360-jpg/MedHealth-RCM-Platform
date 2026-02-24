import { AppShell } from "@/components/layout/app-shell";
import { ProvidersView } from "@/components/providers/providers-view";

export default function ProvidersPage() {
  return (
    <AppShell
      title="Provider Management"
      subtitle="Registered healthcare providers, HPCSA verification and banking details"
      moduleId="providers"
    >
      <ProvidersView />
    </AppShell>
  );
}
