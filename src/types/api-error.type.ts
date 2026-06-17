export type ApiErrorKind =
  | "validation"
  | "bad_request"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "rate_limited"
  | "timeout"
  | "offline"
  | "network"
  | "server"
  | "canceled"
  | "unknown";

export type ApiFieldErrors = Record<string, string[]>;

export type ApiErrorOptions = {
  kind: ApiErrorKind;

  message: string;

  status?: number | null;
  code?: string | null;

  fieldErrors?: ApiFieldErrors;
  globalErrors?: string[];

  requestId?: string | null;
  retryAfterMs?: number | null;

  retryable?: boolean;
};

export class ApiError extends Error {
  readonly kind: ApiErrorKind;

  readonly status: number | null;
  readonly code: string | null;

  readonly fieldErrors: ApiFieldErrors;
  readonly globalErrors: string[];

  readonly requestId: string | null;
  readonly retryAfterMs: number | null;

  readonly retryable: boolean;

  constructor({
    kind,
    message,
    status = null,
    code = null,
    fieldErrors = {},
    globalErrors = [],
    requestId = null,
    retryAfterMs = null,
    retryable = false,
  }: ApiErrorOptions) {
    super(message);

    this.name = "ApiError";

    this.kind = kind;

    this.status = status;
    this.code = code;

    this.fieldErrors = fieldErrors;
    this.globalErrors = globalErrors;

    this.requestId = requestId;
    this.retryAfterMs = retryAfterMs;

    this.retryable = retryable;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export type ApiErrorPresentation = {
  title: string;
  description: string;
};
