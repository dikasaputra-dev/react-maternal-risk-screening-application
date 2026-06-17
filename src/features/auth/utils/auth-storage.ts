import {
  dispatchAuthSessionChanged,
  dispatchAuthSessionExpired,
} from "../events/auth-events";
import type {
  AuthSession,
  AuthSessionBootstrapState,
  AuthSessionEndReason,
  AuthSessionPermissionInput,
  AuthSessionRoleInput,
  AuthSessionUser,
  AuthSessionUserInput,
  SaveAuthSessionInput,
} from "../types/auth-session.type";
import { getJwtExpiresAt, isTimestampExpired } from "./jwt";

export const AUTH_SESSION_STORAGE_KEY = "maternity_auth_session_v2";

export const AUTH_LAST_ACTIVITY_STORAGE_KEY = "maternity_auth_last_activity_v1";

const LEGACY_SESSION_STORAGE_KEYS = [
  "maternity_auth_session_v1",
  "maternity_auth_session",
  "auth_session",
  "authSession",
];

function normalizeRole(role: AuthSessionRoleInput) {
  if (typeof role === "string" && role.trim()) {
    return role.trim();
  }

  if (role && typeof role === "object") {
    if (typeof role.key === "string" && role.key.trim()) {
      return role.key.trim();
    }

    if (typeof role.name === "string" && role.name.trim()) {
      return role.name.trim().toLowerCase();
    }
  }

  return "unknown";
}

function normalizePermission(permission: AuthSessionPermissionInput) {
  if (typeof permission === "string") {
    return permission.trim();
  }

  if (typeof permission.key === "string" && permission.key.trim()) {
    return permission.key.trim();
  }

  if (typeof permission.name === "string" && permission.name.trim()) {
    return permission.name.trim();
  }

  return "";
}

function normalizePermissions(
  permissions: AuthSessionPermissionInput[] | null | undefined,
) {
  if (!Array.isArray(permissions)) {
    return [];
  }

  return Array.from(
    new Set(permissions.map(normalizePermission).filter(Boolean)),
  );
}

function normalizeUser(user: AuthSessionUserInput): AuthSessionUser | null {
  if (!user || typeof user.id !== "string" || !user.id.trim()) {
    return null;
  }

  const username = user.username?.trim() || user.name?.trim();

  if (!username) {
    return null;
  }

  return {
    id: user.id.trim(),

    username,

    email: typeof user.email === "string" ? user.email.trim() : null,

    role: normalizeRole(user.role),

    permissions: normalizePermissions(user.permissions),
  };
}

function getAccessToken(input: SaveAuthSessionInput) {
  return (
    input.accessToken ??
    input.access_token ??
    input.tokens?.accessToken ??
    input.tokens?.access_token ??
    ""
  ).trim();
}

function getRefreshToken(input: SaveAuthSessionInput) {
  return (
    input.refreshToken ??
    input.refresh_token ??
    input.tokens?.refreshToken ??
    input.tokens?.refresh_token ??
    ""
  ).trim();
}

function normalizeAuthSessionInput(
  input: SaveAuthSessionInput,
): AuthSession | null {
  const user = normalizeUser(input.user);

  const accessToken = getAccessToken(input);

  const refreshToken = getRefreshToken(input);

  if (!user || !accessToken || !refreshToken) {
    return null;
  }

  const now = Date.now();

  return {
    version: 2,

    user,

    accessToken,
    refreshToken,

    accessTokenExpiresAt:
      input.accessTokenExpiresAt ?? getJwtExpiresAt(accessToken),

    refreshTokenExpiresAt:
      input.refreshTokenExpiresAt ?? getJwtExpiresAt(refreshToken),

    createdAt: typeof input.createdAt === "number" ? input.createdAt : now,

    updatedAt: now,
  };
}

function isAuthSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const session = value as Partial<AuthSession>;

  return (
    session.version === 2 &&
    typeof session.accessToken === "string" &&
    Boolean(session.accessToken) &&
    typeof session.refreshToken === "string" &&
    Boolean(session.refreshToken) &&
    Boolean(session.user) &&
    typeof session.user?.id === "string" &&
    typeof session.user?.username === "string" &&
    typeof session.user?.role === "string" &&
    Array.isArray(session.user?.permissions)
  );
}

function parseStoredSession(rawValue: string): AuthSession | null {
  try {
    const parsedValue: unknown = JSON.parse(rawValue);

    if (isAuthSession(parsedValue)) {
      return parsedValue;
    }

    return normalizeAuthSessionInput(parsedValue as SaveAuthSessionInput);
  } catch {
    return null;
  }
}

function removeAllSessionKeys() {
  localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);

  LEGACY_SESSION_STORAGE_KEYS.forEach((storageKey) => {
    localStorage.removeItem(storageKey);
  });

  localStorage.removeItem(AUTH_LAST_ACTIVITY_STORAGE_KEY);
}

export function getAuthSession() {
  const currentValue = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);

  if (currentValue) {
    const session = parseStoredSession(currentValue);

    if (!session) {
      localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
    }

    return session;
  }

  for (const legacyKey of LEGACY_SESSION_STORAGE_KEYS) {
    const legacyValue = localStorage.getItem(legacyKey);

    if (!legacyValue) {
      continue;
    }

    const migratedSession = parseStoredSession(legacyValue);

    if (!migratedSession) {
      localStorage.removeItem(legacyKey);

      continue;
    }

    localStorage.setItem(
      AUTH_SESSION_STORAGE_KEY,
      JSON.stringify(migratedSession),
    );

    localStorage.removeItem(legacyKey);

    return migratedSession;
  }

  return null;
}

export function getAuthSessionBootstrapState(): AuthSessionBootstrapState {
  const session = getAuthSession();

  if (!session) {
    return {
      session: null,
      reason: null,
    };
  }

  if (
    session.refreshTokenExpiresAt !== null &&
    isTimestampExpired(session.refreshTokenExpiresAt)
  ) {
    removeAllSessionKeys();

    return {
      session: null,
      reason: "refresh_expired",
    };
  }

  return {
    session,
    reason: null,
  };
}

export function saveAuthSession(input: SaveAuthSessionInput) {
  const session = normalizeAuthSessionInput(input);

  if (!session) {
    throw new Error("Data session autentikasi tidak valid.");
  }

  localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));

  dispatchAuthSessionChanged({
    session,
    reason: null,
  });

  return session;
}

export function replaceAuthSessionTokens(
  currentSession: AuthSession,
  accessToken: string,
  refreshToken: string | null | undefined,
) {
  return saveAuthSession({
    user: currentSession.user,

    accessToken,

    refreshToken: refreshToken ?? currentSession.refreshToken,

    createdAt: currentSession.createdAt,
  });
}

export function clearAuthSession(
  reason: AuthSessionEndReason | null = "manual_logout",
) {
  removeAllSessionKeys();

  dispatchAuthSessionChanged({
    session: null,
    reason,
  });
}

export function expireAuthSession(reason: AuthSessionEndReason) {
  removeAllSessionKeys();

  dispatchAuthSessionExpired(reason);
}

export function isAccessTokenExpired(session: AuthSession) {
  return isTimestampExpired(session.accessTokenExpiresAt);
}

export function isRefreshTokenExpired(session: AuthSession) {
  return isTimestampExpired(session.refreshTokenExpiresAt);
}

export function shouldRefreshAccessToken(
  session: AuthSession,
  leewayMilliseconds: number,
) {
  return isTimestampExpired(session.accessTokenExpiresAt, leewayMilliseconds);
}

export function updateAuthUser(
  user: AuthSessionUserInput,
): AuthSession | null {
  const currentSession =
    getAuthSession();

  if (!currentSession) {
    return null;
  }

  return saveAuthSession({
    user,

    accessToken:
      currentSession.accessToken,

    refreshToken:
      currentSession.refreshToken,

    accessTokenExpiresAt:
      currentSession
        .accessTokenExpiresAt,

    refreshTokenExpiresAt:
      currentSession
        .refreshTokenExpiresAt,

    createdAt:
      currentSession.createdAt,
  });
}

/*
 * Alias untuk kompatibilitas dengan kode lama.
 */
export const setAuthSession = saveAuthSession;

export const removeAuthSession = clearAuthSession;
