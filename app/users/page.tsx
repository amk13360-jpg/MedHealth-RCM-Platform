"use client";

import { AppShell } from "@/components/layout/app-shell";
import { UsersView } from "@/components/users/users-view";

export default function UsersPage() {
  return (
    <AppShell
      title="User Management"
      subtitle="Manage system users, roles, permissions and MFA enforcement"
      moduleId="users"
    >
      <UsersView />
    </AppShell>
  );
}
