import { useCallback, useMemo, useState } from "react";

import {
  getApiFormErrors,
  getFirstApiFieldError,
  mapApiFieldErrors,
  type ApiFieldAliasMap,
  type FormFieldErrorMap,
} from "@/lib/api-validation";
import { normalizeApiError } from "@/lib/api-error";
import type { ApiError } from "@/types/api-error.type";

export function useApiFormErrors<TFieldName extends string>() {
  const [fieldErrors, setFieldErrors] = useState<FormFieldErrorMap<TFieldName>>(
    {},
  );

  const [formErrors, setFormErrors] = useState<string[]>([]);

  const [lastError, setLastError] = useState<ApiError | null>(null);

  const applyError = useCallback(
    (
      error: unknown,

      aliases: ApiFieldAliasMap<TFieldName> = {},
    ) => {
      const apiError = normalizeApiError(error);

      setLastError(apiError);

      setFieldErrors(mapApiFieldErrors<TFieldName>(apiError, aliases));

      setFormErrors(getApiFormErrors(apiError));

      return apiError;
    },
    [],
  );

  const clearFieldError = useCallback((fieldName: TFieldName) => {
    setFieldErrors((currentErrors) => {
      if (!currentErrors[fieldName]) {
        return currentErrors;
      }

      const nextErrors = {
        ...currentErrors,
      };

      delete nextErrors[fieldName];

      return nextErrors;
    });
  }, []);

  const clearFormErrors = useCallback(() => {
    setFormErrors([]);
  }, []);

  const clearAllErrors = useCallback(() => {
    setFieldErrors({});
    setFormErrors([]);
    setLastError(null);
  }, []);

  const getFieldError = useCallback(
    (fieldName: TFieldName) => getFirstApiFieldError(fieldErrors, fieldName),
    [fieldErrors],
  );

  const getFieldErrors = useCallback(
    (fieldName: TFieldName) => fieldErrors[fieldName] ?? [],
    [fieldErrors],
  );

  const hasErrors = useMemo(
    () => formErrors.length > 0 || Object.keys(fieldErrors).length > 0,
    [fieldErrors, formErrors],
  );

  return {
    fieldErrors,
    formErrors,
    lastError,
    hasErrors,

    applyError,

    getFieldError,
    getFieldErrors,

    clearFieldError,
    clearFormErrors,
    clearAllErrors,
  };
}
