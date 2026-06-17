import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

  /*
   * Props lama tetap diterima sementara agar
   * PatientsPage versi sebelumnya tidak error.
   *
   * Tombol edit dan delete tidak lagi
   * ditampilkan di tabel.
   */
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
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle>Data Pasien</CardTitle>

            <CardDescription>
              Cari pasien dan buka detail perjalanan pelayanan.
            </CardDescription>
          </div>

          {canShowCreateButton && (
            <Button type="button" onClick={onCreatePatient}>
              Tambah Pasien
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-5">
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
      </CardContent>
    </Card>
  );
}
