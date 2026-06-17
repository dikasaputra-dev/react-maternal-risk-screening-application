export type AuthSessionEndReason =
  | "manual_logout"
  | "access_expired"
  | "refresh_expired"
  | "refresh_failed"
  | "missing_refresh_token"
  | "unauthorized"
  | "idle_timeout"
  | "cross_tab_logout";

export type AuthSessionStatus = "restoring" | "authenticated" | "anonymous";

export type AuthSessionRoleInput =
  | string
  | {
      key?: string;
      name?: string;
    }
  | null
  | undefined;

export type AuthSessionPermissionInput =
  | string
  | {
      key?: string;
      name?: string;
    };

export type AuthSessionUserInput = {
  id: string;

  username?: string;
  name?: string;

  email?: string | null;

  role?: AuthSessionRoleInput;

  permissions?: AuthSessionPermissionInput[] | null;
};

export type AuthSessionUser = {
  id: string;
  username: string;
  email: string | null;
  role: string;
  permissions: string[];
};

export type AuthSession = {
  version: 2;

  user: AuthSessionUser;

  accessToken: string;
  refreshToken: string;

  accessTokenExpiresAt: number | null;
  refreshTokenExpiresAt: number | null;

  createdAt: number;
  updatedAt: number;
};

export type SaveAuthSessionInput = {
  user: AuthSessionUserInput;

  accessToken?: string;
  refreshToken?: string;

  access_token?: string;
  refresh_token?: string;

  tokens?: {
    accessToken?: string;
    refreshToken?: string;

    access_token?: string;
    refresh_token?: string;
  };

  accessTokenExpiresAt?: number | null;
  refreshTokenExpiresAt?: number | null;

  createdAt?: number;
};

export type AuthSessionBootstrapState = {
  session: AuthSession | null;
  reason: AuthSessionEndReason | null;
};

export type AuthSessionContextValue = {
  session: AuthSession | null;
  status: AuthSessionStatus;

  expirationReason: AuthSessionEndReason | null;

  isLoggingOut: boolean;

  refreshNow: () => Promise<boolean>;
  logout: () => Promise<void>;
};
