import type { AuthSessionEndReason } from "../types/auth-session.type";

export function getLoginReason(reason: AuthSessionEndReason | null) {
  if (reason === "manual_logout") {
    return "logged_out";
  }

  return reason ?? "unauthorized";
}

export function buildLoginUrl({
  pathname,
  search,
  hash,
  reason,
}: {
  pathname: string;
  search: string;
  hash: string;

  reason: AuthSessionEndReason | null;
}) {
  const returnTo = `${pathname}${search}${hash}`;

  const searchParams = new URLSearchParams();

  searchParams.set("reason", getLoginReason(reason));

  if (pathname !== "/login") {
    searchParams.set("returnTo", returnTo);
  }

  return `/login?${searchParams.toString()}`;
}

export function getSafeReturnTo(value: string | null, fallback = "/dashboard") {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }

  try {
    const applicationOrigin = window.location.origin;

    const targetUrl = new URL(value, applicationOrigin);

    if (targetUrl.origin !== applicationOrigin) {
      return fallback;
    }

    if (targetUrl.pathname === "/login") {
      return fallback;
    }

    return targetUrl.pathname + targetUrl.search + targetUrl.hash;
  } catch {
    return fallback;
  }
}
