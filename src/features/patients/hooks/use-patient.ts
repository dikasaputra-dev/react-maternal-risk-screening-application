import { useQuery } from "@tanstack/react-query";

import { getPatientById } from "@/api/patients.api";
import { patientQueryKeys } from "@/features/patients/constants/patient-query-keys";
import { getPatientByIdMock } from "@/features/patients/api/patient-mock-api";
import { env } from "@/config/env";

export function usePatient(patientId: string | undefined) {
  return useQuery({
    queryKey: patientQueryKeys.detail(patientId ?? ""),
    queryFn: () => {
      if (!patientId) {
        throw new Error("Patient ID tidak valid.");
      }

      if (env.mock.patients) {
        return getPatientByIdMock(patientId);
      }

      return getPatientById(patientId);
    },
    enabled: Boolean(patientId),
  });
}
