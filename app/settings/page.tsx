"use client";

import { AppShell } from "@/components/layout/app-shell";
import { SettingsView } from "@/components/settings/settings-view";

export default function SettingsPage() {
  return (
    <AppShell
      title="System Settings"
      subtitle="Security, compliance, database and API configuration"
      moduleId="settings"
    >
      <SettingsView />
    </AppShell>
  );
}
