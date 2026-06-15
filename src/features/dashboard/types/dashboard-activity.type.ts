import type { RiskCategory } from "@/features/clinical-risk/types/risk.type";
import type { ClinicalTimelineEventType } from "@/features/patient-journey/types/patient-journey.type";

export type DashboardActivityPatient = {
  id: string;
  fullName: string;
};

export type DashboardActivityRisk = {
  score: number;
  category: RiskCategory;
};

export type DashboardActivityRecordedBy = {
  id: string;
  name: string;
};

export type DashboardActivity = {
  id: string;

  type: ClinicalTimelineEventType;

  patient: DashboardActivityPatient;

  occurredAt: string;

  title: string;
  description: string;

  recordedBy: DashboardActivityRecordedBy | null;

  risk: DashboardActivityRisk | null;
};
