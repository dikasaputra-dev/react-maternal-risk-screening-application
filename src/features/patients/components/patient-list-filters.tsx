import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";

import type {
  PatientListFilterValues,
  PatientRiskFilter,
} from "../hooks/use-patient-list-search-params";

type PatientListFiltersProps = {
  values: PatientListFilterValues;
  formKey: string;
  hasActiveFilters: boolean;

  onSearch: (search: string) => void;

  onRiskCategoryChange: (riskCategory: PatientRiskFilter) => void;

  onReset: () => void;
};

type RiskFilterOption = {
  value: PatientRiskFilter;
  label: string;
};

const riskFilterOptions: RiskFilterOption[] = [
  {
    value: "all",
    label: "Semua",
  },
  {
    value: "low_risk",
    label: "Risiko Rendah",
  },
  {
    value: "moderate_risk",
    label: "Risiko Sedang",
  },
  {
    value: "high_risk",
    label: "Risiko Tinggi",
  },
];

export function PatientListFilters({
  values,
  formKey,
  hasActiveFilters,
  onSearch,
  onRiskCategoryChange,
  onReset,
}: PatientListFiltersProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    onSearch(String(formData.get("search") ?? ""));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form
          key={formKey}
          onSubmit={handleSubmit}
          className="flex w-full max-w-2xl flex-col gap-2 sm:flex-row"
        >
          <label className="min-w-0 flex-1 space-y-1.5">
            <span className="text-sm font-medium text-slate-700">
              Cari pasien
            </span>

            <input
              type="search"
              name="search"
              defaultValue={values.search}
              placeholder="Nama pasien, pekerjaan, atau status"
              autoComplete="off"
              className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#23736C] focus:ring-2 focus:ring-[#23736C]/15"
            />
          </label>

          <Button type="submit" className="sm:mt-6">
            Cari
          </Button>
        </form>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            className="self-start lg:mt-6"
            onClick={onReset}
          >
            Reset Filter
          </Button>
        )}
      </div>

      <div
        aria-label="Filter kategori risiko"
        className="flex gap-2 overflow-x-auto border-t border-slate-100 pt-4"
      >
        {riskFilterOptions.map((option) => {
          const isActive = values.riskCategory === option.value;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onRiskCategoryChange(option.value)}
              className={[
                "inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border px-4 text-sm font-medium transition",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#23736C] focus-visible:ring-offset-2",
                isActive
                  ? "border-[#23736C] bg-[#EFF8F7] text-[#23736C]"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100",
              ].join(" ")}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
