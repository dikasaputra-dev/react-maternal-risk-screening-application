import { Outlet } from "react-router-dom";

import { LoginRecoveryRedirect } from "@/features/auth/components/login-recovery-redirect";
import { LoginSecurityNotice } from "@/features/auth/components/login-security-notice";

export function PublicLayout() {
  return (
    <div className="min-h-screen bg-slate-100">
      <LoginRecoveryRedirect />
      <LoginSecurityNotice />

      <Outlet />
    </div>
  );
}
