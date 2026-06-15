import type { RiskCategory } from "@/features/clinical-risk/types/risk.type";
import type { ClinicalTimelineEventType } from "@/features/patient-journey/types/patient-journey.type";

export type DashboardActivityDto = {
  id: string;

  type: ClinicalTimelineEventType;

  patient: {
    id: string;
    full_name: string;
  };

  occurred_at: string;

  title: string;
  description: string;

  recorded_by?: {
    id: string;
    name: string;
  } | null;

  risk?: {
    score: number;
    category: RiskCategory;
  } | null;
};
