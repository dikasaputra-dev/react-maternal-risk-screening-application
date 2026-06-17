import axios, { isAxiosError, type InternalAxiosRequestConfig } from "axios";

import { authSecurityConfig } from "@/config/auth-security";
import { dispatchAuthForbidden } from "@/features/auth/events/auth-events";
import {
  AuthSessionExpiredError,
  refreshAuthSession,
} from "@/features/auth/services/auth-session.service";
import {
  expireAuthSession,
  getAuthSession,
  isAccessTokenExpired,
  shouldRefreshAccessToken,
} from "@/features/auth/utils/auth-storage";
import { normalizeApiError } from "@/lib/api-error";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || undefined,

  timeout: authSecurityConfig.requestTimeoutMs,

  transitional: {
    clarifyTimeoutError: true,
  },

  headers: {
    "Content-Type": "application/json",

    Accept: "application/json",
  },
});

function setAuthorizationHeader(
  config: InternalAxiosRequestConfig,
  accessToken: string,
) {
  config.headers.Authorization = `Bearer ${accessToken}`;
}

apiClient.interceptors.request.use(
  async (config) => {
    if (config.skipAuthRefresh) {
      return config;
    }

    const session = getAuthSession();

    if (!session) {
      return config;
    }

    let accessToken = session.accessToken;

    if (shouldRefreshAccessToken(session, authSecurityConfig.refreshLeewayMs)) {
      try {
        const refreshedSession = await refreshAuthSession();

        if (!refreshedSession) {
          throw new AuthSessionExpiredError();
        }

        accessToken = refreshedSession.accessToken;
      } catch (error) {
        /*
         * Token lama masih boleh digunakan
         * selama belum benar-benar expired.
         */
        if (isAccessTokenExpired(session)) {
          return Promise.reject(normalizeApiError(error));
        }
      }
    }

    setAuthorizationHeader(config, accessToken);

    return config;
  },

  (error: unknown) => Promise.reject(normalizeApiError(error)),
);

apiClient.interceptors.response.use(
  (response) => response,

  async (error: unknown) => {
    if (!isAxiosError(error)) {
      return Promise.reject(normalizeApiError(error));
    }

    const status = error.response?.status;

    const originalRequest = error.config;

    if (status === 403) {
      dispatchAuthForbidden({
        url: originalRequest?.url ?? null,

        method: originalRequest?.method ?? null,
      });

      return Promise.reject(normalizeApiError(error));
    }

    if (status !== 401 || !originalRequest || originalRequest.skipAuthRefresh) {
      return Promise.reject(normalizeApiError(error));
    }

    const currentSession = getAuthSession();

    /*
     * Request publik yang menerima 401
     * tidak memicu logout session.
     */
    if (!currentSession) {
      return Promise.reject(normalizeApiError(error));
    }

    if (originalRequest._retry) {
      expireAuthSession("unauthorized");

      return Promise.reject(normalizeApiError(error));
    }

    originalRequest._retry = true;

    try {
      const refreshedSession = await refreshAuthSession({
        force: true,
      });

      if (!refreshedSession) {
        throw new AuthSessionExpiredError();
      }

      originalRequest.headers.Authorization = `Bearer ${refreshedSession.accessToken}`;

      return await apiClient.request(originalRequest);
    } catch (refreshError) {
      return Promise.reject(normalizeApiError(refreshError));
    }
  },
);
