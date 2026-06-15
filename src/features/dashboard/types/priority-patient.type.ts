import type {
  ClinicalAlert,
  ClinicalAttentionLevel,
} from "@/features/clinical-alerts/types/clinical-alert.type";
import type { PatientListItem } from "@/features/patients/types/patient-list.type";

export type PriorityPatientAttention = {
  level: ClinicalAttentionLevel;
  score: number;
  alerts: ClinicalAlert[];
};

export type PriorityPatient = {
  patient: PatientListItem;
  attention: PriorityPatientAttention;
};
