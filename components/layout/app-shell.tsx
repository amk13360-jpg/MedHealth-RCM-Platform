"use client";

import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { AuthGuard } from "@/components/auth/auth-guard";

interface AppShellProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  moduleId: string;
}

export function AppShell({ children, title, subtitle, moduleId }: AppShellProps) {
  return (
    <AuthGuard moduleId={moduleId}>
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar />
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <Header title={title} subtitle={subtitle} />
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
