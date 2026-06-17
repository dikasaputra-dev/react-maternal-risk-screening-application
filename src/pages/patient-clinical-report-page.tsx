import { Link, useParams } from "react-router-dom";

import "@/styles/clinical-report-print.css";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { getAuthSession } from "@/features/auth/utils/auth-storage";
import { hasPermission } from "@/features/auth/utils/permission";
import { ClinicalReportActions } from "@/features/clinical-report/components/clinical-report-actions";
import { PrintableClinicalReport } from "@/features/clinical-report/components/printable-clinical-report";
import { usePatientHandoverReport } from "@/features/clinical-report/hooks/use-patient-handover-report";
import { patientRoutes } from "@/features/patients/constants/patient-routes";

export function PatientClinicalReportPage() {
  const { patientId } = useParams<{
    patientId: string;
  }>();

  const session = getAuthSession();

  const canViewReport = hasPermission(session?.user, "view_patients");

  const reportQuery = usePatientHandoverReport(patientId);

  if (!patientId) {
    return (
      <ErrorState
        title="Patient ID tidak valid"
        description="Laporan klinis tidak dapat dibuka tanpa ID pasien."
      />
    );
  }

  if (!canViewReport) {
    return (
      <ErrorState
        title="Tidak memiliki akses"
        description="Akun Anda tidak memiliki izin untuk melihat laporan pasien."
      />
    );
  }

  if (reportQuery.isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="min-h-screen bg-[#F8FAFC] p-4 sm:p-6"
      >
        <span className="sr-only">Memuat laporan klinis...</span>

        <div className="mx-auto max-w-5xl space-y-5">
          <TableSkeleton rows={3} columns={3} />

          <TableSkeleton rows={5} columns={2} />

          <TableSkeleton rows={6} columns={2} />
        </div>
      </div>
    );
  }

  if (reportQuery.isError || !reportQuery.data) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-6">
        <div className="mx-auto max-w-5xl">
          <ErrorState
            title="Laporan klinis gagal dimuat"
            description="Terjadi kesalahan saat menyusun laporan dan ringkasan serah-terima pasien."
            action={
              <Button
                type="button"
                variant="outline"
                onClick={() => reportQuery.refetch()}
              >
                Coba Lagi
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const report = reportQuery.data;

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-6">
      <div className="mx-auto max-w-5xl">
        <div
          data-print-hidden="true"
          className="mb-5 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center sm:justify-between"
        >
          <Link
            to={patientRoutes.detail(report.patient.id)}
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#23736C] focus-visible:ring-offset-2"
          >
            Kembali ke Ringkasan Pasien
          </Link>

          <ClinicalReportActions
            report={report}
            onPrint={() => window.print()}
          />
        </div>

        <PrintableClinicalReport report={report} />
      </div>
    </div>
  );
}
