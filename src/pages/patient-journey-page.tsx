import { useParams } from "react-router-dom";

import { ApiErrorState } from "@/components/ui/api-error-state";
import { ErrorState } from "@/components/ui/error-state";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { ClinicalTimeline } from "@/features/patient-journey/components/clinical-timeline";
import { PatientJourneySummary } from "@/features/patient-journey/components/patient-journey-summary";
import { usePatientJourney } from "@/features/patient-journey/hooks/use-patient-journey";
import { PatientNextActionCard } from "@/features/patients/components/patient-next-action-card";

export function PatientJourneyPage() {
  const { patientId } = useParams<{
    patientId: string;
  }>();

  const journeyQuery = usePatientJourney(patientId);

  if (!patientId) {
    return (
      <ErrorState
        title="Patient ID tidak valid"
        description="Ringkasan pasien tidak dapat dibuka tanpa ID pasien."
      />
    );
  }

  if (journeyQuery.isLoading) {
    return (
      <div role="status" aria-live="polite" className="space-y-5">
        <span className="sr-only">Memuat ringkasan perjalanan pasien...</span>

        <TableSkeleton rows={1} columns={2} />

        <TableSkeleton rows={2} columns={4} />

        <TableSkeleton rows={4} columns={2} />
      </div>
    );
  }

  if (journeyQuery.isError || !journeyQuery.data) {
    return (
      <ApiErrorState
        error={
          journeyQuery.isError
            ? new Error("Ringkasan perjalanan pasien gagal dimuat.")
            : new Error("Data perjalanan pasien tidak tersedia.")
        }
        onRetry={() => {
          void journeyQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-5">
      <PatientNextActionCard patientId={patientId} />

      <PatientJourneySummary journey={journeyQuery.data} />

      <ClinicalTimeline events={journeyQuery.data.timeline} />
    </div>
  );
}
