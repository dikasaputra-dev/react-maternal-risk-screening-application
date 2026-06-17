function parsePositiveNumber(value: string | undefined, fallbackValue: number) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
    return fallbackValue;
  }

  return parsedValue;
}

function parseNonNegativeNumber(
  value: string | undefined,
  fallbackValue: number,
) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue) || parsedValue < 0) {
    return fallbackValue;
  }

  return parsedValue;
}

const idleTimeoutMinutes = parseNonNegativeNumber(
  import.meta.env.VITE_SESSION_IDLE_TIMEOUT_MINUTES,
  30,
);

const refreshLeewaySeconds = parsePositiveNumber(
  import.meta.env.VITE_AUTH_REFRESH_LEEWAY_SECONDS,
  60,
);

const refreshRetrySeconds = parsePositiveNumber(
  import.meta.env.VITE_AUTH_REFRESH_RETRY_SECONDS,
  30,
);

const requestTimeoutSeconds = parsePositiveNumber(
  import.meta.env.VITE_API_REQUEST_TIMEOUT_SECONDS,
  15,
);

export const authSecurityConfig = {
  idleTimeoutMs: idleTimeoutMinutes === 0 ? 0 : idleTimeoutMinutes * 60 * 1000,

  refreshLeewayMs: refreshLeewaySeconds * 1000,

  refreshRetryMs: refreshRetrySeconds * 1000,

  requestTimeoutMs: requestTimeoutSeconds * 1000,

  activityWriteThrottleMs: 30_000,

  maximumTimerDelayMs: 2_147_000_000,
} as const;
