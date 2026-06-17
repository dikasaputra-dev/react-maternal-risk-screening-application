import { Button } from "./button";
import { ErrorState } from "./error-state";

import { getApiErrorPresentation, normalizeApiError } from "@/lib/api-error";

type ApiErrorStateProps = {
  error: unknown;

  onRetry?: () => void;

  retryLabel?: string;
};

export function ApiErrorState({
  error,
  onRetry,
  retryLabel = "Coba Lagi",
}: ApiErrorStateProps) {
  const apiError = normalizeApiError(error);

  const presentation = getApiErrorPresentation(apiError);

  const canRetry = apiError.retryable && typeof onRetry === "function";

  return (
    <div className="space-y-3">
      <ErrorState
        title={presentation.title}
        description={presentation.description}
        action={
          canRetry ? (
            <Button type="button" variant="outline" onClick={onRetry}>
              {retryLabel}
            </Button>
          ) : undefined
        }
      />

      {apiError.requestId && (
        <p className="text-center text-xs text-slate-500">
          Request ID:{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
            {apiError.requestId}
          </code>
        </p>
      )}
    </div>
  );
}
