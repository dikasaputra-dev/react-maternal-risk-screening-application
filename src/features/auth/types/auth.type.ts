export type AuthRole = "nurse" | "admin";

export type UserRole = AuthRole;

export type LoginAccountType = "nurse" | "admin";

export type AuthPermission = string;

export type Permission = AuthPermission;

export type AuthUser = {
  id: string;
  name: string;

  nim: string | null;
  email: string | null;

  role: AuthRole;
  permissions: AuthPermission[];
};

export type User = AuthUser;

export type LoginFormValues = {
  loginAs: LoginAccountType;
  identifier: string;
  password: string;
};

export type NurseLoginPayload = {
  loginAs: "nurse";
  nim: string;
  password: string;
};

export type AdminLoginPayload = {
  loginAs: "admin";
  email: string;
  password: string;
};

export type LoginPayload = NurseLoginPayload | AdminLoginPayload;

export type LoginCredentials = LoginFormValues;

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;

  tokenType: string;

  expiresInSeconds: number | null;
  refreshExpiresInSeconds: number | null;
};

export type LoginResult = {
  user: AuthUser;
  tokens: AuthTokens;
  message: string;
};
