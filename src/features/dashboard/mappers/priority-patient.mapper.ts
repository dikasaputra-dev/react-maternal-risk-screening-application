import { getClinicalAlertsFromCodes } from "@/features/clinical-alerts/utils/clinical-alert";
import { mapPatientListItemDtoToPatientListItem } from "@/features/patients/mappers/patient.mapper";

import type { PriorityPatientDto } from "../types/priority-patient.dto";
import type { PriorityPatient } from "../types/priority-patient.type";

export function mapPriorityPatientDtoToPriorityPatient(
  dto: PriorityPatientDto,
): PriorityPatient {
  return {
    patient: mapPatientListItemDtoToPatientListItem(dto.patient),

    attention: {
      level: dto.attention.level,

      score: dto.attention.score,

      alerts: getClinicalAlertsFromCodes(dto.attention.alert_codes),
    },
  };
}

export function mapPriorityPatientDtosToPriorityPatients(
  dtos: PriorityPatientDto[],
) {
  return dtos.map(mapPriorityPatientDtoToPriorityPatient);
}
