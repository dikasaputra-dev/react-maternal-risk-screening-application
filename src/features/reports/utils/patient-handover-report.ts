import { buildClinicalAttentionSummary } from "@/features/clinical-alerts/utils/clinical-alert";
import type { PatientJourneyData } from "@/features/patient-journey/types/patient-journey.type";
import {
  educationLabelMap,
  religionLabelMap,
} from "@/features/patients/constants/patient-options";
import type { PatientListItem } from "@/features/patients/types/patient-list.type";
import type { Patient } from "@/features/patients/types/patient.type";
import { calculateAgeFromDateOfBirth } from "@/lib/date";

import type { PatientHandoverReport } from "../types/patient-handover-report.type";

type BuildPatientHandoverReportParameters = {
  patient: Patient;
  journey: PatientJourneyData;
};

function isMilestoneCompleted(
  journey: PatientJourneyData,
  milestoneKey:
    | "initial_screening"
    | "labor_monitoring"
    | "delivery_outcome"
    | "newborn_outcome",
) {
  return journey.milestones.some(
    (milestone) =>
      milestone.key === milestoneKey && milestone.status === "completed",
  );
}

function buildPatientListItemForAttention(
  patient: Patient,
  journey: PatientJourneyData,
): PatientListItem {
  return {
    ...patient,

    journey: {
      status: journey.status,

      documentedMilestones: journey.documentedMilestones,

      totalMilestones: journey.totalMilestones,

      completionPercentage: journey.completionPercentage,

      monitoringEntryCount: journey.monitoringEntryCount,

      clinicalActionCount: journey.clinicalActionCount,

      hasInitialScreening: isMilestoneCompleted(journey, "initial_screening"),

      hasDeliveryOutcome: isMilestoneCompleted(journey, "delivery_outcome"),

      hasNewbornOutcome: isMilestoneCompleted(journey, "newborn_outcome"),
    },
  };
}

function findLatestTimelineEvent(
  journey: PatientJourneyData,
  type:
    | "labor_monitoring"
    | "clinical_action"
    | "delivery_outcome"
    | "newborn_outcome",
) {
  return journey.timeline.find((event) => event.type === type) ?? null;
}

export function buildPatientHandoverReport({
  patient,
  journey,
}: BuildPatientHandoverReportParameters): PatientHandoverReport {
  const patientListItem = buildPatientListItemForAttention(patient, journey);

  const attention = buildClinicalAttentionSummary(patientListItem);

  return {
    generatedAt: new Date().toISOString(),

    patient: {
      id: patient.id,

      fullName: patient.fullName,

      dateOfBirth: patient.dateOfBirth,

      age: calculateAgeFromDateOfBirth(patient.dateOfBirth),

      religion: religionLabelMap[patient.religion],

      education: educationLabelMap[patient.education],

      occupation: patient.occupation,

      race: patient.race,

      updatedAt: patient.updatedAt,
    },

    journey: {
      status: journey.status,

      documentedMilestones: journey.documentedMilestones,

      totalMilestones: journey.totalMilestones,

      completionPercentage: journey.completionPercentage,

      monitoringEntryCount: journey.monitoringEntryCount,

      clinicalActionCount: journey.clinicalActionCount,

      milestones: journey.milestones,
    },

    attention: {
      level: attention.level,

      score: attention.score,

      alerts: attention.alerts,
    },

    clinical: {
      latestRisk: journey.latestRisk,

      latestMonitoring: findLatestTimelineEvent(journey, "labor_monitoring"),

      latestClinicalAction: findLatestTimelineEvent(journey, "clinical_action"),

      deliveryOutcome: findLatestTimelineEvent(journey, "delivery_outcome"),

      newbornOutcome: findLatestTimelineEvent(journey, "newborn_outcome"),
    },

    timeline: journey.timeline,
  };
}
