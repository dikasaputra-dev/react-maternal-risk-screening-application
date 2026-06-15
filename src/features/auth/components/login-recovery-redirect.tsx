import { Navigate, useLocation, useSearchParams } from "react-router-dom";

import { useAuthSession } from "../hooks/use-auth-session";
import { getSafeReturnTo } from "../utils/auth-redirect";

export function LoginRecoveryRedirect() {
  const location = useLocation();

  const [searchParams] = useSearchParams();

  const { status } = useAuthSession();

  if (location.pathname !== "/login") {
    return null;
  }

  if (status !== "authenticated") {
    return null;
  }

  const returnTo = getSafeReturnTo(searchParams.get("returnTo"));

  return <Navigate to={returnTo} replace />;
}
