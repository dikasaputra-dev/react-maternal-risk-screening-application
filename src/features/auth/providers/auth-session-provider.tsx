import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";

import { authSecurityConfig } from "@/config/auth-security";

import { AuthSessionContext } from "../context/auth-session-context";
import {
  AUTH_SESSION_CHANGED_EVENT,
  AUTH_SESSION_EXPIRED_EVENT,
  type AuthSessionChangedDetail,
  type AuthSessionExpiredDetail,
} from "../events/auth-events";
import {
  refreshAuthSession,
  revokeCurrentAuthSession,
} from "../services/auth-session.service";
import type {
  AuthSession,
  AuthSessionContextValue,
  AuthSessionEndReason,
  AuthSessionStatus,
} from "../types/auth-session.type";
import {
  AUTH_SESSION_STORAGE_KEY,
  clearAuthSession,
  expireAuthSession,
  getAuthSessionBootstrapState,
  shouldRefreshAccessToken,
} from "../utils/auth-storage";

type AuthSessionProviderProps = {
  children: ReactNode;
};

type AuthProviderState = {
  session: AuthSession | null;
  expirationReason: AuthSessionEndReason | null;
  restoring: boolean;
};

export function AuthSessionProvider({ children }: AuthSessionProviderProps) {
  const queryClient = useQueryClient();

  const [state, setState] = useState<AuthProviderState>(() => {
    const bootstrapState = getAuthSessionBootstrapState();

    return {
      session: bootstrapState.session,
      expirationReason: bootstrapState.reason,

      restoring: Boolean(
        bootstrapState.session &&
        shouldRefreshAccessToken(
          bootstrapState.session,
          authSecurityConfig.refreshLeewayMs,
        ),
      ),
    };
  });

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const didAttemptRestore = useRef(false);

  const refreshNow = useCallback(async (): Promise<boolean> => {
    try {
      const refreshedSession = await refreshAuthSession({
        force: true,
      });

      return Boolean(refreshedSession);
    } catch {
      return false;
    }
  }, []);

  /*
   * Melakukan refresh token saat aplikasi pertama kali
   * dibuka apabila access token hampir atau sudah kedaluwarsa.
   */
  useEffect(() => {
    if (didAttemptRestore.current || !state.restoring) {
      return;
    }

    didAttemptRestore.current = true;

    let cancelled = false;

    const timeoutId = window.setTimeout(() => {
      void refreshNow().finally(() => {
        if (cancelled) {
          return;
        }

        setState((currentState) => ({
          ...currentState,
          restoring: false,
        }));
      });
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [refreshNow, state.restoring]);

  /*
   * Sinkronisasi perubahan session dalam tab yang sama.
   */
  useEffect(() => {
    const handleSessionChanged = (event: Event) => {
      const customEvent = event as CustomEvent<AuthSessionChangedDetail>;

      const nextSession = customEvent.detail.session;

      setState({
        session: nextSession,
        expirationReason: customEvent.detail.reason,
        restoring: false,
      });

      if (!nextSession) {
        queryClient.clear();
      }
    };

    const handleSessionExpired = (event: Event) => {
      const customEvent = event as CustomEvent<AuthSessionExpiredDetail>;

      setState({
        session: null,
        expirationReason: customEvent.detail.reason,
        restoring: false,
      });

      queryClient.clear();
    };

    window.addEventListener(AUTH_SESSION_CHANGED_EVENT, handleSessionChanged);

    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);

    return () => {
      window.removeEventListener(
        AUTH_SESSION_CHANGED_EVENT,
        handleSessionChanged,
      );

      window.removeEventListener(
        AUTH_SESSION_EXPIRED_EVENT,
        handleSessionExpired,
      );
    };
  }, [queryClient]);

  /*
   * Sinkronisasi logout dan perubahan session antar-tab.
   */
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== AUTH_SESSION_STORAGE_KEY) {
        return;
      }

      const bootstrapState = getAuthSessionBootstrapState();

      if (!bootstrapState.session) {
        setState((currentState) => ({
          session: null,

          expirationReason: currentState.session
            ? "cross_tab_logout"
            : bootstrapState.reason,

          restoring: false,
        }));

        queryClient.clear();

        return;
      }

      setState({
        session: bootstrapState.session,
        expirationReason: null,
        restoring: false,
      });
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, [queryClient]);

  /*
   * Menjadwalkan refresh access token dan expiry
   * refresh token.
   */
  useEffect(() => {
    const session = state.session;

    if (!session) {
      return;
    }

    let refreshTimerId: number | null = null;

    let refreshExpiryTimerId: number | null = null;

    let retryTimerId: number | null = null;

    let cancelled = false;

    const scheduleRetry = () => {
      retryTimerId = window.setTimeout(() => {
        void runScheduledRefresh();
      }, authSecurityConfig.refreshRetryMs);
    };

    const runScheduledRefresh = async () => {
      if (cancelled) {
        return;
      }

      try {
        const refreshedSession = await refreshAuthSession({
          force: true,
        });

        if (!refreshedSession) {
          return;
        }
      } catch {
        if (!cancelled) {
          scheduleRetry();
        }
      }
    };

    if (session.accessTokenExpiresAt !== null) {
      const refreshDelay =
        session.accessTokenExpiresAt -
        Date.now() -
        authSecurityConfig.refreshLeewayMs;

      refreshTimerId = window.setTimeout(
        () => {
          void runScheduledRefresh();
        },
        Math.min(
          Math.max(refreshDelay, 0),
          authSecurityConfig.maximumTimerDelayMs,
        ),
      );
    }

    if (session.refreshTokenExpiresAt !== null) {
      const expiryDelay = session.refreshTokenExpiresAt - Date.now();

      refreshExpiryTimerId = window.setTimeout(
        () => {
          expireAuthSession("refresh_expired");
        },
        Math.min(
          Math.max(expiryDelay, 0),
          authSecurityConfig.maximumTimerDelayMs,
        ),
      );
    }

    return () => {
      cancelled = true;

      if (refreshTimerId !== null) {
        window.clearTimeout(refreshTimerId);
      }

      if (refreshExpiryTimerId !== null) {
        window.clearTimeout(refreshExpiryTimerId);
      }

      if (retryTimerId !== null) {
        window.clearTimeout(retryTimerId);
      }
    };
  }, [state.session]);

  const logout = useCallback(async (): Promise<void> => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);

    try {
      await revokeCurrentAuthSession();
    } catch {
      /*
       * Session lokal tetap dibersihkan meskipun
       * blacklist refresh token gagal.
       */
    } finally {
      clearAuthSession("manual_logout");

      queryClient.clear();

      setIsLoggingOut(false);
    }
  }, [isLoggingOut, queryClient]);

  const status: AuthSessionStatus = state.restoring
    ? "restoring"
    : state.session
      ? "authenticated"
      : "anonymous";

  const contextValue = useMemo<AuthSessionContextValue>(
    () => ({
      session: state.session,
      status,
      expirationReason: state.expirationReason,
      isLoggingOut,
      refreshNow,
      logout,
    }),
    [
      state.session,
      state.expirationReason,
      status,
      isLoggingOut,
      refreshNow,
      logout,
    ],
  );

  return (
    <AuthSessionContext.Provider value={contextValue}>
      {children}
    </AuthSessionContext.Provider>
  );
}
