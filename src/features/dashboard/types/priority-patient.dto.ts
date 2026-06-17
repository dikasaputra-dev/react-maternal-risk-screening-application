import type {
  ClinicalAlertCode,
  ClinicalAttentionLevel,
} from "@/features/clinical-alerts/types/clinical-alert.type";
import type { PatientListItemDto } from "@/features/patients/types/patient-list.dto";

export type PriorityPatientDto = {
  patient: PatientListItemDto;

  attention: {
    level: ClinicalAttentionLevel;
    score: number;
    alert_codes: ClinicalAlertCode[];
  };
};
