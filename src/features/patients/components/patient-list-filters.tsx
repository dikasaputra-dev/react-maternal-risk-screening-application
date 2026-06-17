import type { FormEvent } from "react";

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
          className="flex w-full max-w-xl flex-col gap-2 sm:flex-row"
        >
          <label className="min-w-0 flex-1">
            <span className="sr-only">Cari pasien</span>

            <input
              type="search"
              name="search"
              defaultValue={values.search}
              placeholder="Cari nama pasien..."
              autoComplete="off"
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </label>

          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Cari
          </button>
        </form>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-10 self-start items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Reset Filter
          </button>
        )}
      </div>

      <div
        aria-label="Filter kategori risiko"
        className="flex gap-2 overflow-x-auto pb-1"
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
                "inline-flex h-9 shrink-0 items-center justify-center rounded-full border px-4 text-sm font-medium transition",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
                isActive
                  ? "border-blue-600 bg-blue-600 text-white"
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
