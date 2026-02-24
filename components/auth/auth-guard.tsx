"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, ROLE_PERMISSIONS } from "@/lib/auth-context";
import { Activity } from "lucide-react";

interface AuthGuardProps {
  children: React.ReactNode;
  /** The module ID this page belongs to (e.g. "claims", "payments") */
  moduleId: string;
}

export function AuthGuard({ children, moduleId }: AuthGuardProps) {
  const { currentUser, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }
    if (currentUser) {
      const allowed = ROLE_PERMISSIONS[currentUser.role].canAccessModules;
      if (!allowed.includes(moduleId)) {
        // Redirect to the first allowed module for this role
        const first = allowed[0];
        router.replace(first === "dashboard" ? "/" : `/${first}`);
      }
    }
  }, [isAuthenticated, currentUser, moduleId, router]);

  // Not yet authenticated — show loading shimmer
  if (!isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center bg-sidebar">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-sidebar-primary animate-pulse">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <p className="text-sm text-sidebar-foreground/60">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  // Authenticated but not allowed — show brief redirect notice
  if (currentUser) {
    const allowed = ROLE_PERMISSIONS[currentUser.role].canAccessModules;
    if (!allowed.includes(moduleId)) {
      return (
        <div className="flex h-screen items-center justify-center bg-background">
          <div className="flex flex-col items-center gap-3 text-center px-6">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100">
              <Activity className="w-6 h-6 text-red-500" />
            </div>
            <p className="text-sm font-semibold text-foreground">Access Restricted</p>
            <p className="text-xs text-muted-foreground max-w-xs">
              Your role ({ROLE_PERMISSIONS[currentUser.role].label}) does not have permission
              to access this module. Redirecting...
            </p>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
}
