import { Outlet, useParams } from "react-router-dom";

import { ApiErrorState } from "@/components/ui/api-error-state";
import { ErrorState } from "@/components/ui/error-state";
import { TableSkeleton } from "@/components/ui/table-skeleton";

import { PatientDetailHeader } from "./patient-detail-header";
import { PatientWorkflowTabs } from "./patient-workflow-tabs";
import { usePatient } from "../hooks/use-patient";
import { usePatientWorkflow } from "../hooks/use-patient-workflow";

export function PatientWorkflowLayout() {
  const { patientId } = useParams<{
    patientId: string;
  }>();

  const patientQuery = usePatient(patientId);

  const workflowQuery = usePatientWorkflow(patientId);

  if (!patientId) {
    return (
      <ErrorState
        title="Patient ID tidak valid"
        description="Detail pasien tidak dapat dibuka tanpa ID pasien."
      />
    );
  }

  if (patientQuery.isLoading || workflowQuery.isLoading) {
    return (
      <div role="status" aria-live="polite" className="space-y-5">
        <span className="sr-only">Memuat detail pasien...</span>

        <TableSkeleton rows={2} columns={3} />

        <TableSkeleton rows={1} columns={5} />

        <TableSkeleton rows={4} columns={3} />
      </div>
    );
  }

  if (patientQuery.isError) {
    return (
      <ApiErrorState
        error={patientQuery.error}
        onRetry={() => {
          void patientQuery.refetch();
        }}
      />
    );
  }

  if (workflowQuery.isError) {
    return (
      <ApiErrorState
        error={workflowQuery.error}
        onRetry={() => {
          void workflowQuery.refetch();
        }}
      />
    );
  }

  if (!patientQuery.data || !workflowQuery.data) {
    return (
      <ErrorState
        title="Data pasien tidak tersedia"
        description="Identitas atau status pelayanan pasien tidak ditemukan."
      />
    );
  }

  return (
    <div className="space-y-5">
      <PatientDetailHeader
        patient={patientQuery.data}
        workflow={workflowQuery.data}
      />

      <PatientWorkflowTabs
        patientId={patientId}
        workflow={workflowQuery.data}
      />

      <Outlet />
    </div>
  );
}
