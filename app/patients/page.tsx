import { AppShell } from "@/components/layout/app-shell";
import { PatientsView } from "@/components/patients/patients-view";

export default function PatientsPage() {
  return (
    <AppShell
      title="Patient Management"
      subtitle="Registered patients, POPIA consent status and medical aid details"
      moduleId="patients"
    >
      <PatientsView />
    </AppShell>
  );
}
