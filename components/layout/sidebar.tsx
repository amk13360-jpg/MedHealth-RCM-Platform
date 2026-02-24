"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  FileText,
  CreditCard,
  BarChart3,
  ShieldCheck,
  Settings,
  LogOut,
  ChevronRight,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth, ROLE_PERMISSIONS } from "@/lib/auth-context";

const ALL_NAV_ITEMS = [
  { id: "dashboard",  label: "Dashboard",     href: "/",             icon: LayoutDashboard },
  { id: "patients",   label: "Patients",      href: "/patients",     icon: Users },
  { id: "providers",  label: "Providers",     href: "/providers",    icon: Stethoscope },
  { id: "claims",     label: "Claims",        href: "/claims",       icon: FileText },
  { id: "payments",   label: "Payments",      href: "/payments",     icon: CreditCard },
  { id: "reports",    label: "Reports",       href: "/reports",      icon: BarChart3 },
  { id: "audit",      label: "Audit Trail",   href: "/audit",        icon: ShieldCheck },
  { id: "users",      label: "User Management", href: "/users",      icon: Users },
  { id: "settings",   label: "Settings",      href: "/settings",     icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const allowedModules = currentUser
    ? ROLE_PERMISSIONS[currentUser.role].canAccessModules
    : [];

  const navItems = ALL_NAV_ITEMS.filter((item) =>
    allowedModules.includes(item.id)
  );

  return (
    <aside className="flex h-screen w-60 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-sidebar-border">
        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-sidebar-primary">
          <Activity className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-sidebar-foreground leading-none">MedHealthRCM</p>
          <p className="text-[10px] text-sidebar-foreground/50 mt-0.5">Billing Platform</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">
          Navigation
        </p>
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-primary font-medium"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {isActive && <ChevronRight className="w-3 h-3 opacity-60" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Footer */}
      {currentUser && (
        <div className="border-t border-sidebar-border p-3">
          <div className="flex items-center gap-3 rounded-md px-2 py-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-sidebar-primary text-white text-xs font-semibold shrink-0">
              {currentUser.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-sidebar-foreground truncate">{currentUser.name}</p>
              <p className="text-[10px] text-sidebar-foreground/50 capitalize truncate">
                {ROLE_PERMISSIONS[currentUser.role].label}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="text-sidebar-foreground/40 hover:text-sidebar-foreground transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
