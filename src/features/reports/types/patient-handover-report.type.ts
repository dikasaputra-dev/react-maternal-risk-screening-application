import type {
  ClinicalAlert,
  ClinicalAttentionLevel,
} from "@/features/clinical-alerts/types/clinical-alert.type";
import type { PatientRiskSummary } from "@/features/clinical-risk/types/risk.type";
import type {
  ClinicalTimelineEvent,
  JourneyMilestone,
  PatientJourneyStatus,
} from "@/features/patient-journey/types/patient-journey.type";

export type PatientHandoverIdentity = {
  id: string;
  fullName: string;
  dateOfBirth: string;
  age: number;
  religion: string;
  education: string;
  occupation: string;
  race: string;
  updatedAt: string;
};

export type PatientHandoverJourney = {
  status: PatientJourneyStatus;

  documentedMilestones: number;
  totalMilestones: number;
  completionPercentage: number;

  monitoringEntryCount: number;
  clinicalActionCount: number;

  milestones: JourneyMilestone[];
};

export type PatientHandoverAttention = {
  level: ClinicalAttentionLevel | null;
  score: number;
  alerts: ClinicalAlert[];
};

export type PatientHandoverClinicalSnapshot = {
  latestRisk: PatientRiskSummary | null;

  latestMonitoring: ClinicalTimelineEvent | null;

  latestClinicalAction: ClinicalTimelineEvent | null;

  deliveryOutcome: ClinicalTimelineEvent | null;

  newbornOutcome: ClinicalTimelineEvent | null;
};

export type PatientHandoverReport = {
  generatedAt: string;

  patient: PatientHandoverIdentity;

  journey: PatientHandoverJourney;

  attention: PatientHandoverAttention;

  clinical: PatientHandoverClinicalSnapshot;

  timeline: ClinicalTimelineEvent[];
};
