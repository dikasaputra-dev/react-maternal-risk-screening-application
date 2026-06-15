import type {
  AuthSession,
  AuthSessionEndReason,
} from "../types/auth-session.type";

export const AUTH_SESSION_CHANGED_EVENT = "maternity:auth-session-changed";

export const AUTH_SESSION_EXPIRED_EVENT = "maternity:auth-session-expired";

export const AUTH_FORBIDDEN_EVENT = "maternity:auth-forbidden";

export const AUTH_REFRESH_UNAVAILABLE_EVENT =
  "maternity:auth-refresh-unavailable";

export type AuthSessionChangedDetail = {
  session: AuthSession | null;

  reason: AuthSessionEndReason | null;
};

export type AuthSessionExpiredDetail = {
  reason: AuthSessionEndReason;
};

export type AuthForbiddenDetail = {
  url: string | null;
  method: string | null;
};

export type AuthRefreshUnavailableDetail = {
  message: string;
};

function dispatchWindowEvent<T>(eventName: string, detail: T) {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(
    new CustomEvent<T>(eventName, {
      detail,
    }),
  );
}

export function dispatchAuthSessionChanged(detail: AuthSessionChangedDetail) {
  dispatchWindowEvent(AUTH_SESSION_CHANGED_EVENT, detail);
}

export function dispatchAuthSessionExpired(reason: AuthSessionEndReason) {
  dispatchWindowEvent(AUTH_SESSION_EXPIRED_EVENT, {
    reason,
  } satisfies AuthSessionExpiredDetail);
}

export function dispatchAuthForbidden(detail: AuthForbiddenDetail) {
  dispatchWindowEvent(AUTH_FORBIDDEN_EVENT, detail);
}

export function dispatchAuthRefreshUnavailable(message: string) {
  dispatchWindowEvent(AUTH_REFRESH_UNAVAILABLE_EVENT, {
    message,
  } satisfies AuthRefreshUnavailableDetail);
}
