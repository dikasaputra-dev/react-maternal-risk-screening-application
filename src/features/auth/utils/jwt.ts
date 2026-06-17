type JwtPayload = {
  exp?: number;
  iat?: number;

  [key: string]: unknown;
};

function decodeBase64Url(value: string) {
  const normalizedValue = value.replace(/-/g, "+").replace(/_/g, "/");

  const paddingLength = (4 - (normalizedValue.length % 4)) % 4;

  const paddedValue = normalizedValue + "=".repeat(paddingLength);

  const binaryValue = window.atob(paddedValue);

  const bytes = Uint8Array.from(binaryValue, (character) =>
    character.charCodeAt(0),
  );

  return new TextDecoder().decode(bytes);
}

export function decodeJwtPayload(token: string): JwtPayload | null {
  const segments = token.split(".");

  if (segments.length !== 3) {
    return null;
  }

  try {
    const payloadText = decodeBase64Url(segments[1]);

    const payload: unknown = JSON.parse(payloadText);

    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return null;
    }

    return payload as JwtPayload;
  } catch {
    return null;
  }
}

export function getJwtExpiresAt(token: string): number | null {
  const payload = decodeJwtPayload(token);

  if (!payload || typeof payload.exp !== "number") {
    return null;
  }

  return payload.exp * 1000;
}

export function isTimestampExpired(
  expiresAt: number | null,
  leewayMilliseconds = 0,
) {
  if (expiresAt === null) {
    return false;
  }

  return expiresAt <= Date.now() + leewayMilliseconds;
}
