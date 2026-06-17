import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

export type PatientRiskFilter =
  | "all"
  | "low_risk"
  | "moderate_risk"
  | "high_risk";

export type PatientListFilterValues = {
  search: string;
  riskCategory: PatientRiskFilter;
};

const supportedRiskFilters: PatientRiskFilter[] = [
  "all",
  "low_risk",
  "moderate_risk",
  "high_risk",
];

const DEFAULT_PAGE_SIZE = 10;

function isPatientRiskFilter(value: string | null): value is PatientRiskFilter {
  return supportedRiskFilters.includes(value as PatientRiskFilter);
}

function parsePage(value: string | null) {
  const page = Number(value);

  if (!Number.isInteger(page) || page < 1) {
    return 1;
  }

  return page;
}

export function usePatientListSearchParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search")?.trim() ?? "";

  const riskCategoryParameter = searchParams.get("risk_category");

  const riskCategory = isPatientRiskFilter(riskCategoryParameter)
    ? riskCategoryParameter
    : "all";

  const page = parsePage(searchParams.get("page"));

  const filters = useMemo<PatientListFilterValues>(
    () => ({
      search,
      riskCategory,
    }),
    [search, riskCategory],
  );

  const applySearch = useCallback(
    (nextSearch: string) => {
      const nextSearchParams = new URLSearchParams(searchParams);

      const normalizedSearch = nextSearch.trim();

      if (normalizedSearch) {
        nextSearchParams.set("search", normalizedSearch);
      } else {
        nextSearchParams.delete("search");
      }

      nextSearchParams.delete("page");

      setSearchParams(nextSearchParams);
    },
    [searchParams, setSearchParams],
  );

  const setRiskCategory = useCallback(
    (nextRiskCategory: PatientRiskFilter) => {
      const nextSearchParams = new URLSearchParams(searchParams);

      if (nextRiskCategory === "all") {
        nextSearchParams.delete("risk_category");
      } else {
        nextSearchParams.set("risk_category", nextRiskCategory);
      }

      nextSearchParams.delete("page");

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
    const nextSearchParams = new URLSearchParams(searchParams);

    nextSearchParams.delete("search");

    nextSearchParams.delete("risk_category");

    nextSearchParams.delete("page");

    setSearchParams(nextSearchParams);
  }, [searchParams, setSearchParams]);

  const hasActiveFilters = Boolean(search) || riskCategory !== "all";

  return {
    filters,
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    hasActiveFilters,

    applySearch,
    setRiskCategory,
    setPage,
    resetFilters,
  };
}
