import { useMemo } from "react";

import { usePatientJourney } from "@/features/patient-journey/hooks/use-patient-journey";

import { buildPatientHandoverReport } from "../utils/patient-handover-report";

export function usePatientHandoverReport(patientId: string | undefined) {
  const journeyQuery = usePatientJourney(patientId);

  const data = useMemo(() => {
    if (!journeyQuery.patient || !journeyQuery.data) {
      return null;
    }

    return buildPatientHandoverReport({
      patient: journeyQuery.patient,

      journey: journeyQuery.data,
    });
  }, [journeyQuery.patient, journeyQuery.data]);

  return {
    data,

    isLoading: journeyQuery.isLoading,

    isError: journeyQuery.isError,

    refetch: journeyQuery.refetch,
  };
}
