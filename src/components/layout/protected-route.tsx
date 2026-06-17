import type { ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

import { AccessDeniedState } from "@/features/auth/components/access-denied-state";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import {
  getUserRole,
  hasEveryPermission,
} from "@/features/auth/utils/permission";
import { buildLoginUrl } from "@/features/auth/utils/auth-redirect";

type ProtectedRouteProps = {
  allowedRoles?: string[];

  requiredPermissions?: string[];

  children?: ReactNode;
};

export function ProtectedRoute({
  allowedRoles = [],
  requiredPermissions = [],
  children,
}: ProtectedRouteProps) {
  const location = useLocation();

  const { session, status, expirationReason } = useAuthSession();

  if (status === "restoring") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6"
      >
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-[#23736C]" />

          <p className="mt-4 text-sm font-medium text-slate-700">
            Memulihkan sesi...
          </p>

          <span className="sr-only">
            Sistem sedang memperbarui access token.
          </span>
        </div>
      </div>
    );
  }

  if (status !== "authenticated" || !session) {
    const loginUrl = buildLoginUrl({
      pathname: location.pathname,

      search: location.search,

      hash: location.hash,

      reason: expirationReason,
    });

    return <Navigate to={loginUrl} replace />;
  }

  const role = getUserRole(session.user);

  const hasAllowedRole =
    allowedRoles.length === 0 || Boolean(role && allowedRoles.includes(role));

  const hasRequiredPermissions =
    requiredPermissions.length === 0 ||
    hasEveryPermission(session.user, requiredPermissions);

  if (!hasAllowedRole || !hasRequiredPermissions) {
    return <AccessDeniedState />;
  }

  if (children) {
    return children;
  }

  return <Outlet />;
}
