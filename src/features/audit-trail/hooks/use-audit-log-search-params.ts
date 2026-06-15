import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import type {
  AuditActionFilter,
  AuditLogFilterValues,
  AuditModelFilter,
} from "../types/audit-log.type";

const auditActionFilters: AuditActionFilter[] = [
  "all",
  "CREATE",
  "UPDATE",
  "DELETE",
  "LOGIN",
  "LOGOUT",
  "LOGIN_FAILED",
];

const auditModelFilters: AuditModelFilter[] = [
  "all",
  "Patient",
  "InitialScreening",
  "LaborMonitoring",
  "ClinicalAction",
  "DeliveryOutcome",
  "NewbornOutcome",
  "User",
  "System",
];

const supportedPageSizes = [10, 20, 50];

function isAuditActionFilter(value: string | null): value is AuditActionFilter {
  return auditActionFilters.includes(value as AuditActionFilter);
}

function isAuditModelFilter(value: string | null): value is AuditModelFilter {
  return auditModelFilters.includes(value as AuditModelFilter);
}

function parsePositiveInteger(value: string | null, fallback: number) {
  const parsedValue = Number(value);

  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    return fallback;
  }

  return parsedValue;
}

function parsePageSize(value: string | null) {
  const pageSize = parsePositiveInteger(value, 10);

  return supportedPageSizes.includes(pageSize) ? pageSize : 10;
}

export function useAuditLogSearchParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search")?.trim() ?? "";

  const actionParam = searchParams.get("action");

  const modelNameParam = searchParams.get("model_name");

  const action = isAuditActionFilter(actionParam) ? actionParam : "all";

  const modelName = isAuditModelFilter(modelNameParam) ? modelNameParam : "all";

  const page = parsePositiveInteger(searchParams.get("page"), 1);

  const pageSize = parsePageSize(searchParams.get("page_size"));

  const filters: AuditLogFilterValues = useMemo(
    () => ({
      search,
      action,
      modelName,
      pageSize,
    }),
    [search, action, modelName, pageSize],
  );

  const applyFilters = useCallback(
    (values: AuditLogFilterValues) => {
      const nextSearchParams = new URLSearchParams(searchParams);

      const normalizedSearch = values.search.trim();

      if (normalizedSearch) {
        nextSearchParams.set("search", normalizedSearch);
      } else {
        nextSearchParams.delete("search");
      }

      if (values.action !== "all") {
        nextSearchParams.set("action", values.action);
      } else {
        nextSearchParams.delete("action");
      }

      if (values.modelName !== "all") {
        nextSearchParams.set("model_name", values.modelName);
      } else {
        nextSearchParams.delete("model_name");
      }

      if (values.pageSize !== 10) {
        nextSearchParams.set("page_size", String(values.pageSize));
      } else {
        nextSearchParams.delete("page_size");
      }

      nextSearchParams.set("page", "1");

      setSearchParams(nextSearchParams);
    },
    [searchParams, setSearchParams],
  );

  const setPage = useCallback(
    (nextPage: number) => {
      const nextSearchParams = new URLSearchParams(searchParams);

      if (nextPage <= 1) {
        nextSearchParams.delete("page");
      } else {
        nextSearchParams.set("page", String(nextPage));
      }

      setSearchParams(nextSearchParams);
    },
    [searchParams, setSearchParams],
  );

  const resetFilters = useCallback(() => {
    setSearchParams({});
  }, [setSearchParams]);

  return {
    filters,
    page,
    applyFilters,
    setPage,
    resetFilters,
  };
}
