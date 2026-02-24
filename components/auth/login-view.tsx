"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, Eye, EyeOff, AlertCircle, Shield, Lock, CheckCircle2 } from "lucide-react";
import { useAuth, ROLE_PERMISSIONS } from "@/lib/auth-context";
import { MOCK_USERS } from "@/lib/data";
import { cn } from "@/lib/utils";

const ROLE_COLOR_MAP: Record<string, string> = {
  admin:    "bg-red-100 text-red-700 border-red-200",
  billing:  "bg-blue-100 text-blue-700 border-blue-200",
  provider: "bg-emerald-100 text-emerald-700 border-emerald-200",
  finance:  "bg-amber-100 text-amber-700 border-amber-200",
  auditor:  "bg-slate-100 text-slate-700 border-slate-200",
};

export function LoginView() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail]               = useState("");
  const [password, setPassword]         = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError]               = useState("");
  const [isLoading, setIsLoading]       = useState(false);
  const [success, setSuccess]           = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    const result = login(email, password);
    setIsLoading(false);
    if (result.success) {
      setSuccess(true);
      setTimeout(() => router.push("/"), 600);
    } else {
      setError(result.error ?? "Login failed.");
    }
  };

  const quickLogin = (userEmail: string) => {
    setEmail(userEmail);
    setPassword("demo");
    setError("");
  };

  const activeUsers = MOCK_USERS.filter((u) => u.isActive);

  return (
    <div className="min-h-screen bg-sidebar flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Brand header */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-sidebar-primary">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-base font-bold text-sidebar-foreground leading-none">MedHealthRCM</p>
            <p className="text-[11px] text-sidebar-foreground/50 mt-0.5">
              Medical Billing &amp; Revenue Cycle Platform
            </p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl shadow-xl overflow-hidden">

          {/* Form section */}
          <div className="px-6 pt-6 pb-4">
            <h1 className="text-sm font-semibold text-foreground mb-1">Sign in to your account</h1>
            <p className="text-xs text-muted-foreground mb-5">
              Select a demo user below, then click Sign In.
            </p>

            {error && (
              <div className="flex items-start gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-xs text-red-700">{error}</p>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 p-3 mb-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <p className="text-xs text-emerald-700 font-medium">Login successful — redirecting...</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5">
                  Email address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  placeholder="Select a user below or type email"
                  required
                  className="w-full px-3 py-2.5 text-sm rounded-md border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-foreground mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(""); }}
                    placeholder='Use "demo" for all accounts'
                    required
                    className="w-full pl-3 pr-10 py-2.5 text-sm rounded-md border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || success}
                className={cn(
                  "w-full py-2.5 text-sm font-semibold rounded-md transition-all mt-1",
                  isLoading || success
                    ? "bg-primary/50 text-primary-foreground cursor-not-allowed"
                    : "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.99]"
                )}
              >
                {isLoading ? "Signing in..." : success ? "Redirecting..." : "Sign In"}
              </button>
            </form>

            <div className="flex items-center gap-2 mt-3 p-2.5 bg-secondary rounded-lg">
              <Shield className="w-3.5 h-3.5 text-primary shrink-0" />
              <p className="text-[11px] text-muted-foreground">
                All sessions are logged for POPIA compliance. MFA enforced for Admin, Billing &amp; Finance.
              </p>
            </div>
          </div>

          {/* Demo quick-login users */}
          <div className="px-6 pb-6 border-t border-border pt-4">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <Lock className="w-3 h-3" />
              Demo Accounts — click to select (password: demo)
            </p>
            <div className="space-y-1.5">
              {activeUsers.map((user) => {
                const roleConfig = ROLE_PERMISSIONS[user.role];
                const isSelected = email === user.email;
                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => quickLogin(user.email)}
                    className={cn(
                      "flex items-center gap-3 w-full px-3 py-2.5 text-left rounded-lg border transition-all",
                      isSelected
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "border-border hover:bg-secondary hover:border-border"
                    )}
                  >
                    {/* Avatar */}
                    <div
                      className={cn(
                        "w-7 h-7 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 border",
                        isSelected ? "bg-primary text-primary-foreground border-primary" : "bg-muted text-muted-foreground border-border"
                      )}
                    >
                      {user.name.split(" ").map((n) => n[0]).join("").replace(".", "").slice(0, 2).toUpperCase()}
                    </div>

                    {/* Name + email */}
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-xs font-medium truncate", isSelected ? "text-primary" : "text-foreground")}>
                        {user.name}
                      </p>
                      <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
                    </div>

                    {/* Role badge */}
                    <span
                      className={cn(
                        "text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0",
                        ROLE_COLOR_MAP[user.role]
                      )}
                    >
                      {roleConfig.label}
                    </span>

                    {isSelected && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Access guide */}
            <div className="mt-4 rounded-lg border border-border bg-secondary/50 p-3">
              <p className="text-[11px] font-semibold text-foreground mb-2">Role Access Guide</p>
              <div className="space-y-1">
                {Object.entries(ROLE_PERMISSIONS).map(([role, config]) => (
                  <div key={role} className="flex items-start gap-2 text-[10px]">
                    <span className={cn("px-1.5 py-0.5 rounded border font-medium shrink-0 leading-tight", ROLE_COLOR_MAP[role])}>
                      {config.label}
                    </span>
                    <span className="text-muted-foreground leading-tight">
                      {config.canAccessModules.join(", ")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-sidebar-foreground/40 mt-4">
          MedHealthRCM v1.0 · Protected by POPIA · All access is audited
        </p>
      </div>
    </div>
  );
}
