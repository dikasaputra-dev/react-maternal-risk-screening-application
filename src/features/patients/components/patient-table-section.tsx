import { ApiErrorState } from "@/components/ui/api-error-state";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/ui/table-skeleton";

import { PatientListFilters } from "./patient-list-filters";
import { PatientListPagination } from "./patient-list-pagination";
import { PatientTable } from "./patient-table";
import { usePatientListSearchParams } from "../hooks/use-patient-list-search-params";
import { usePatients } from "../hooks/use-patients";
import type { Patient } from "../types/patient.type";

type PatientTableSectionProps = {
  canCreatePatient?: boolean;

  onCreatePatient?: () => void;

  canUpdatePatient?: boolean;
  canDeletePatient?: boolean;

  onEditPatient?: (patient: Patient) => void;

  onDeletePatient?: (patientId: string) => void;
};

export function PatientTableSection({
  canCreatePatient = false,
  onCreatePatient,
}: PatientTableSectionProps) {
  const {
    filters,
    page,
    pageSize,
    hasActiveFilters,

    applySearch,
    setRiskCategory,
    setPage,
    resetFilters,
  } = usePatientListSearchParams();

  const patientsQuery = usePatients({
    search: filters.search || undefined,

    riskCategory:
      filters.riskCategory === "all" ? undefined : filters.riskCategory,

    page,
    pageSize,
  });

  const formKey = [filters.search, filters.riskCategory].join("-");

  const canShowCreateButton =
    canCreatePatient && typeof onCreatePatient === "function";

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#23736C]">
            Manajemen Pasien
          </p>

          <h2 className="mt-1 text-2xl font-semibold text-slate-950 sm:text-[28px]">
            Data Pasien Bersalin
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Cari pasien, cek status skrining, dan lanjutkan pencatatan klinis
            dari satu daftar kerja.
          </p>
        </div>

        {canShowCreateButton && (
          <Button type="button" onClick={onCreatePatient}>
            Tambah Pasien
          </Button>
        )}
      </div>

      <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-5">
        <PatientListFilters
          values={filters}
          formKey={formKey}
          hasActiveFilters={hasActiveFilters}
          onSearch={applySearch}
          onRiskCategoryChange={setRiskCategory}
          onReset={resetFilters}
        />

        {patientsQuery.isLoading ? (
          <TableSkeleton rows={pageSize} columns={6} />
        ) : patientsQuery.isError ? (
          <ApiErrorState
            error={patientsQuery.error}
            onRetry={() => {
              void patientsQuery.refetch();
            }}
          />
        ) : (
          <>
            <PatientTable
              patients={patientsQuery.data?.data ?? []}
              hasActiveFilters={hasActiveFilters}
            />

            {patientsQuery.data && (
              <PatientListPagination
                currentPage={patientsQuery.data.pagination.currentPage}
                totalPages={patientsQuery.data.pagination.totalPages}
                count={patientsQuery.data.pagination.count}
                pageSize={patientsQuery.data.pagination.pageSize}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}
