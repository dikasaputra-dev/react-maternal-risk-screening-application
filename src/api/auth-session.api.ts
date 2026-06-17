import axios from "axios";

import { authSecurityConfig } from "@/config/auth-security";

type UnknownRecord = Record<string, unknown>;

export type RefreshTokenResponse = {
  accessToken: string;

  refreshToken: string | null;
};

const authTransport = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || undefined,

  timeout: authSecurityConfig.requestTimeoutMs,

  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

function isRecord(value: unknown): value is UnknownRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function unwrapResponseRecord(value: unknown): UnknownRecord {
  if (!isRecord(value)) {
    throw new Error("Response autentikasi tidak valid.");
  }

  if (isRecord(value.data)) {
    return value.data;
  }

  return value;
}

function getStringValue(record: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    const value = record[key];

    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return null;
}

export async function requestAccessTokenRefresh(
  refreshToken: string,
): Promise<RefreshTokenResponse> {
  const response = await authTransport.post("/api/auth/refresh/", {
    refresh: refreshToken,
  });

  const responseData = unwrapResponseRecord(response.data);

  const accessToken = getStringValue(responseData, ["access_token", "access"]);

  const rotatedRefreshToken = getStringValue(responseData, [
    "refresh_token",
    "refresh",
  ]);

  if (!accessToken) {
    throw new Error("Server tidak mengembalikan access token baru.");
  }

  return {
    accessToken,

    refreshToken: rotatedRefreshToken,
  };
}

export async function requestRefreshTokenBlacklist(refreshToken: string) {
  await authTransport.post("/api/auth/logout/", {
    refresh_token: refreshToken,
  });
}
