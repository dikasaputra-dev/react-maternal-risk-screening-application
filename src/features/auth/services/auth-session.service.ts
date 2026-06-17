import { isAxiosError } from "axios";

import {
  requestAccessTokenRefresh,
  requestRefreshTokenBlacklist,
} from "@/api/auth-session.api";
import { authSecurityConfig } from "@/config/auth-security";

import { dispatchAuthRefreshUnavailable } from "../events/auth-events";
import type { AuthSession } from "../types/auth-session.type";
import {
  expireAuthSession,
  getAuthSession,
  isRefreshTokenExpired,
  replaceAuthSessionTokens,
  shouldRefreshAccessToken,
} from "../utils/auth-storage";

let activeRefreshPromise: Promise<AuthSession | null> | null = null;

export class AuthSessionExpiredError extends Error {
  constructor(message = "Sesi autentikasi telah berakhir.") {
    super(message);

    this.name = "AuthSessionExpiredError";
  }
}

function isTerminalRefreshError(error: unknown) {
  if (!isAxiosError(error)) {
    return false;
  }

  const status = error.response?.status;

  return status === 400 || status === 401 || status === 403;
}

async function performRefresh(force: boolean): Promise<AuthSession | null> {
  const session = getAuthSession();

  if (!session) {
    return null;
  }

  if (!session.refreshToken) {
    expireAuthSession("missing_refresh_token");

    return null;
  }

  if (isRefreshTokenExpired(session)) {
    expireAuthSession("refresh_expired");

    return null;
  }

  if (
    !force &&
    !shouldRefreshAccessToken(session, authSecurityConfig.refreshLeewayMs)
  ) {
    return session;
  }

  try {
    const tokenResponse = await requestAccessTokenRefresh(session.refreshToken);

    return replaceAuthSessionTokens(
      session,
      tokenResponse.accessToken,
      tokenResponse.refreshToken,
    );
  } catch (error) {
    if (isTerminalRefreshError(error)) {
      expireAuthSession("refresh_failed");

      return null;
    }

    dispatchAuthRefreshUnavailable(
      "Access token belum dapat diperbarui karena koneksi atau server sedang bermasalah.",
    );

    throw error;
  }
}

export async function refreshAuthSession(options?: { force?: boolean }) {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  const refreshPromise = performRefresh(options?.force ?? false);

  activeRefreshPromise = refreshPromise;

  try {
    return await refreshPromise;
  } finally {
    if (activeRefreshPromise === refreshPromise) {
      activeRefreshPromise = null;
    }
  }
}

export async function revokeCurrentAuthSession() {
  const session = getAuthSession();

  if (!session?.refreshToken) {
    return;
  }

  await requestRefreshTokenBlacklist(session.refreshToken);
}
