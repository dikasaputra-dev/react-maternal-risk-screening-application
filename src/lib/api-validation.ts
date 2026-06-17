import { normalizeApiError, normalizeApiFieldPath } from "./api-error";

export type ApiFieldAliasMap<TFieldName extends string> = Partial<
  Record<string, TFieldName>
>;

export type FormFieldErrorMap<TFieldName extends string> = Partial<
  Record<TFieldName, string[]>
>;

function uniqueMessages(messages: string[]) {
  return Array.from(
    new Set(messages.map((message) => message.trim()).filter(Boolean)),
  );
}

function resolveFormFieldName<TFieldName extends string>(
  serverFieldName: string,
  aliases: ApiFieldAliasMap<TFieldName>,
) {
  const normalizedFieldName = normalizeApiFieldPath(serverFieldName);

  return (
    aliases[serverFieldName] ??
    aliases[normalizedFieldName] ??
    (normalizedFieldName as TFieldName)
  );
}

export function mapApiFieldErrors<TFieldName extends string>(
  error: unknown,
  aliases: ApiFieldAliasMap<TFieldName> = {},
): FormFieldErrorMap<TFieldName> {
  const apiError = normalizeApiError(error);

  const result: FormFieldErrorMap<TFieldName> = {};

  Object.entries(apiError.fieldErrors).forEach(
    ([serverFieldName, messages]) => {
      const formFieldName = resolveFormFieldName(serverFieldName, aliases);

      result[formFieldName] = uniqueMessages([
        ...(result[formFieldName] ?? []),

        ...messages,
      ]);
    },
  );

  return result;
}

export function getApiFormErrors(error: unknown) {
  const apiError = normalizeApiError(error);

  if (apiError.globalErrors.length > 0) {
    return uniqueMessages(apiError.globalErrors);
  }

  if (apiError.kind === "validation") {
    return apiError.message ? [apiError.message] : [];
  }

  return [apiError.message];
}

export function getFirstApiFieldError<TFieldName extends string>(
  fieldErrors: FormFieldErrorMap<TFieldName>,
  fieldName: TFieldName,
) {
  return fieldErrors[fieldName]?.[0] ?? null;
}
