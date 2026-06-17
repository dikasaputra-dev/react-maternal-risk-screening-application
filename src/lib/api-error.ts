import { isAxiosError, isCancel } from "axios";

import {
  ApiError,
  type ApiErrorKind,
  type ApiErrorPresentation,
  type ApiFieldErrors,
} from "@/types/api-error.type";

type UnknownRecord = Record<string, unknown>;

const RESERVED_ERROR_KEYS = new Set([
  "success",
  "status",
  "status_code",
  "code",
  "error_code",
  "message",
  "detail",
  "error",
  "errors",
  "request_id",
  "requestId",
  "trace_id",
  "traceId",
  "timestamp",
  "retry_after",
  "retryAfter",
]);

const GLOBAL_ERROR_KEYS = new Set([
  "non_field_errors",
  "nonFieldErrors",
  "__all__",
  "global",
  "global_errors",
]);

function isRecord(value: unknown): value is UnknownRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function uniqueStrings(values: string[]) {
  return Array.from(
    new Set(values.map((value) => value.trim()).filter(Boolean)),
  );
}

function readString(record: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    const value = record[key];

    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return null;
}

function collectMessages(value: unknown): string[] {
  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return [String(value)];
  }

  if (Array.isArray(value)) {
    return uniqueStrings(value.flatMap(collectMessages));
  }

  if (isRecord(value)) {
    const directMessage = readString(value, ["message", "detail", "error"]);

    if (directMessage) {
      return [directMessage];
    }
  }

  return [];
}

function camelCaseSegment(value: string) {
  return value.replace(/[_-]+([a-zA-Z0-9])/g, (_, character: string) =>
    character.toUpperCase(),
  );
}

export function normalizeApiFieldPath(value: string) {
  return value.split(".").map(camelCaseSegment).join(".");
}

function appendFieldMessages(
  target: ApiFieldErrors,
  fieldName: string,
  messages: string[],
) {
  if (messages.length === 0) {
    return;
  }

  const normalizedFieldName = normalizeApiFieldPath(fieldName);

  target[normalizedFieldName] = uniqueStrings([
    ...(target[normalizedFieldName] ?? []),

    ...messages,
  ]);
}

function flattenValidationErrors(
  value: unknown,
  path: string,
  target: ApiFieldErrors,
) {
  if (Array.isArray(value)) {
    const directMessages = collectMessages(value);

    if (directMessages.length > 0 && path) {
      appendFieldMessages(target, path, directMessages);

      return;
    }

    value.forEach((item, index) => {
      flattenValidationErrors(
        item,
        path ? `${path}.${index}` : String(index),
        target,
      );
    });

    return;
  }

  if (isRecord(value)) {
    const directMessages = collectMessages(value);

    if (directMessages.length > 0 && path) {
      appendFieldMessages(target, path, directMessages);

      return;
    }

    Object.entries(value).forEach(([key, nestedValue]) => {
      const nestedPath = path ? `${path}.${key}` : key;

      flattenValidationErrors(nestedValue, nestedPath, target);
    });

    return;
  }

  const messages = collectMessages(value);

  if (messages.length > 0 && path) {
    appendFieldMessages(target, path, messages);
  }
}

function extractGlobalErrorMessages(payload: unknown): string[] {
  if (!isRecord(payload)) {
    return [];
  }

  const messages: string[] = [];

  const directMessage = readString(payload, ["message", "detail"]);

  if (directMessage) {
    messages.push(directMessage);
  }

  for (const key of GLOBAL_ERROR_KEYS) {
    messages.push(...collectMessages(payload[key]));
  }

  const errors = payload.errors;

  if (isRecord(errors)) {
    for (const key of GLOBAL_ERROR_KEYS) {
      messages.push(...collectMessages(errors[key]));
    }
  }

  return uniqueStrings(messages);
}

function removeGlobalFields(fieldErrors: ApiFieldErrors) {
  const result: ApiFieldErrors = {};

  Object.entries(fieldErrors).forEach(([fieldName, messages]) => {
    const rootField = fieldName.split(".")[0];

    if (GLOBAL_ERROR_KEYS.has(rootField)) {
      return;
    }

    result[fieldName] = messages;
  });

  return result;
}

function extractFieldErrors(payload: unknown, status: number | null) {
  if (!isRecord(payload)) {
    return {};
  }

  const fieldErrors: ApiFieldErrors = {};

  if (isRecord(payload.errors) || Array.isArray(payload.errors)) {
    flattenValidationErrors(payload.errors, "", fieldErrors);

    return removeGlobalFields(fieldErrors);
  }

  if (status !== 400 && status !== 422) {
    return {};
  }

  Object.entries(payload).forEach(([key, value]) => {
    if (RESERVED_ERROR_KEYS.has(key) || GLOBAL_ERROR_KEYS.has(key)) {
      return;
    }

    flattenValidationErrors(value, key, fieldErrors);
  });

  return removeGlobalFields(fieldErrors);
}

function readHeader(headers: unknown, headerName: string) {
  if (!headers) {
    return null;
  }

  const headersWithGet = headers as {
    get?: (name: string) => unknown;
  };

  if (typeof headersWithGet.get === "function") {
    const value = headersWithGet.get(headerName);

    if (typeof value === "string") {
      return value;
    }
  }

  if (isRecord(headers)) {
    const normalizedHeaderName = headerName.toLowerCase();

    for (const [key, value] of Object.entries(headers)) {
      if (key.toLowerCase() !== normalizedHeaderName) {
        continue;
      }

      if (typeof value === "string") {
        return value;
      }

      if (typeof value === "number") {
        return String(value);
      }
    }
  }

  return null;
}

function parseRetryAfterValue(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    return value * 1000;
  }

  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  const normalizedValue = value.trim();

  const numericValue = Number(normalizedValue);

  if (Number.isFinite(numericValue) && numericValue >= 0) {
    return numericValue * 1000;
  }

  const dateValue = Date.parse(normalizedValue);

  if (Number.isNaN(dateValue)) {
    return null;
  }

  return Math.max(dateValue - Date.now(), 0);
}

function getRetryAfterMs(payload: unknown, headers: unknown) {
  const headerValue = readHeader(headers, "retry-after");

  const headerDelay = parseRetryAfterValue(headerValue);

  if (headerDelay !== null) {
    return headerDelay;
  }

  if (!isRecord(payload)) {
    return null;
  }

  return parseRetryAfterValue(payload.retry_after ?? payload.retryAfter);
}

function getRequestId(payload: unknown, headers: unknown) {
  const headerRequestId =
    readHeader(headers, "x-request-id") ??
    readHeader(headers, "x-correlation-id");

  if (headerRequestId) {
    return headerRequestId;
  }

  if (!isRecord(payload)) {
    return null;
  }

  return readString(payload, [
    "request_id",
    "requestId",
    "trace_id",
    "traceId",
  ]);
}

function getApiErrorCode(payload: unknown, axiosCode?: string) {
  if (isRecord(payload)) {
    const payloadCode = readString(payload, ["code", "error_code"]);

    if (payloadCode) {
      return payloadCode;
    }
  }

  return axiosCode ?? null;
}

function getErrorKind(
  status: number | null,
  hasFieldErrors: boolean,
): ApiErrorKind {
  if (status === 400 && hasFieldErrors) {
    return "validation";
  }

  switch (status) {
    case 400:
      return "bad_request";

    case 401:
      return "unauthorized";

    case 403:
      return "forbidden";

    case 404:
      return "not_found";

    case 409:
      return "conflict";

    case 422:
      return "validation";

    case 429:
      return "rate_limited";

    case 408:
      return "timeout";

    default:
      if (status !== null && status >= 500) {
        return "server";
      }

      return "unknown";
  }
}

function getFallbackMessage(kind: ApiErrorKind) {
  switch (kind) {
    case "validation":
      return "Periksa kembali data yang Anda masukkan.";

    case "bad_request":
      return "Permintaan tidak dapat diproses oleh server.";

    case "unauthorized":
      return "Sesi autentikasi tidak valid atau telah berakhir.";

    case "forbidden":
      return "Akun Anda tidak memiliki izin untuk menjalankan tindakan ini.";

    case "not_found":
      return "Data yang diminta tidak ditemukan.";

    case "conflict":
      return "Data tidak dapat disimpan karena terjadi konflik dengan data yang sudah ada.";

    case "rate_limited":
      return "Terlalu banyak permintaan. Tunggu beberapa saat sebelum mencoba kembali.";

    case "timeout":
      return "Server membutuhkan waktu terlalu lama untuk merespons.";

    case "offline":
      return "Browser mendeteksi bahwa perangkat sedang offline.";

    case "network":
      return "Tidak dapat terhubung ke server.";

    case "server":
      return "Server mengalami gangguan saat memproses permintaan.";

    case "canceled":
      return "Permintaan dibatalkan.";

    default:
      return "Terjadi kesalahan yang tidak diketahui.";
  }
}

function isBrowserOffline() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

function isTimeoutCode(code: string | undefined) {
  return code === "ECONNABORTED" || code === "ETIMEDOUT";
}

function isRetryableKind(kind: ApiErrorKind) {
  return (
    kind === "timeout" ||
    kind === "network" ||
    kind === "rate_limited" ||
    kind === "server"
  );
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function normalizeApiError(error: unknown): ApiError {
  if (isApiError(error)) {
    return error;
  }

  if (isCancel(error)) {
    return new ApiError({
      kind: "canceled",

      message: getFallbackMessage("canceled"),

      code: "REQUEST_CANCELED",

      retryable: false,
    });
  }

  if (error instanceof Error && error.name === "AuthSessionExpiredError") {
    return new ApiError({
      kind: "unauthorized",

      message: getFallbackMessage("unauthorized"),

      status: 401,

      code: "SESSION_EXPIRED",

      retryable: false,
    });
  }

  if (isAxiosError(error)) {
    const status =
      typeof error.response?.status === "number" ? error.response.status : null;

    const payload = error.response?.data;

    const fieldErrors = extractFieldErrors(payload, status);

    const hasFieldErrors = Object.keys(fieldErrors).length > 0;

    let kind: ApiErrorKind;

    if (isTimeoutCode(error.code)) {
      kind = "timeout";
    } else if (!error.response && isBrowserOffline()) {
      kind = "offline";
    } else if (!error.response) {
      kind = "network";
    } else {
      kind = getErrorKind(status, hasFieldErrors);
    }

    const globalErrors = extractGlobalErrorMessages(payload);

    const payloadMessage = isRecord(payload)
      ? readString(payload, ["message", "detail"])
      : null;

    const message =
      payloadMessage ?? globalErrors[0] ?? getFallbackMessage(kind);

    const retryAfterMs = getRetryAfterMs(payload, error.response?.headers);

    return new ApiError({
      kind,

      message,

      status,

      code: getApiErrorCode(payload, error.code),

      fieldErrors,

      globalErrors,

      requestId: getRequestId(payload, error.response?.headers),

      retryAfterMs,

      retryable: isRetryableKind(kind),
    });
  }

  if (error instanceof Error) {
    return new ApiError({
      kind: "unknown",

      message: error.message || getFallbackMessage("unknown"),

      code: error.name,

      retryable: false,
    });
  }

  return new ApiError({
    kind: "unknown",

    message: getFallbackMessage("unknown"),

    retryable: false,
  });
}

export function getApiErrorPresentation(error: unknown): ApiErrorPresentation {
  const apiError = normalizeApiError(error);

  switch (apiError.kind) {
    case "validation":
      return {
        title: "Data belum valid",

        description: apiError.message,
      };

    case "bad_request":
      return {
        title: "Permintaan tidak valid",

        description: apiError.message,
      };

    case "unauthorized":
      return {
        title: "Sesi telah berakhir",

        description: apiError.message,
      };

    case "forbidden":
      return {
        title: "Akses ditolak",

        description: apiError.message,
      };

    case "not_found":
      return {
        title: "Data tidak ditemukan",

        description: apiError.message,
      };

    case "conflict":
      return {
        title: "Terjadi konflik data",

        description: apiError.message,
      };

    case "rate_limited":
      return {
        title: "Terlalu banyak permintaan",

        description: apiError.message,
      };

    case "timeout":
      return {
        title: "Waktu permintaan habis",

        description: apiError.message,
      };

    case "offline":
      return {
        title: "Perangkat sedang offline",

        description: apiError.message,
      };

    case "network":
      return {
        title: "Koneksi server bermasalah",

        description: apiError.message,
      };

    case "server":
      return {
        title: "Server sedang bermasalah",

        description: apiError.message,
      };

    case "canceled":
      return {
        title: "Permintaan dibatalkan",

        description: apiError.message,
      };

    default:
      return {
        title: "Terjadi kesalahan",

        description: apiError.message,
      };
  }
}

export function shouldRetryApiQuery(failureCount: number, error: unknown) {
  const apiError = normalizeApiError(error);

  if (
    failureCount >= 2 ||
    apiError.kind === "offline" ||
    apiError.kind === "canceled"
  ) {
    return false;
  }

  return apiError.retryable;
}

export function getApiRetryDelay(attemptIndex: number, error: unknown) {
  const apiError = normalizeApiError(error);

  if (apiError.retryAfterMs !== null) {
    return Math.min(apiError.retryAfterMs, 60_000);
  }

  return Math.min(1_000 * 2 ** attemptIndex, 30_000);
}
