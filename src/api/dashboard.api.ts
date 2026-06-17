import { apiClient } from "./client";

import { mapPriorityPatientDtosToPriorityPatients } from "@/features/dashboard/mappers/priority-patient.mapper";
import type { PriorityPatientDto } from "@/features/dashboard/types/priority-patient.dto";
import type { PriorityPatient } from "@/features/dashboard/types/priority-patient.type";
import { unwrapApiList } from "@/lib/api-response";

export async function getPriorityPatients(
  limit = 6,
): Promise<PriorityPatient[]> {
  const response = await apiClient.get("/api/dashboard/priority-patients/", {
    params: {
      limit,
    },
  });

  const dtos = unwrapApiList<PriorityPatientDto>(response.data);

  return mapPriorityPatientDtosToPriorityPatients(dtos);
}
