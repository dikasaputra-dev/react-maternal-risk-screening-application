import { clinicalDecisionLabelMap } from "@/features/clinical-actions/constants/clinical-action-options";
import { clinicalActionsMock } from "@/features/clinical-actions/data/clinical-actions.mock";
import type { ClinicalAction } from "@/features/clinical-actions/types/clinical-action.type";
import { riskCategoryConfig } from "@/features/clinical-risk/constants/risk-config";
import { deliveryOutcomeConfig } from "@/features/delivery-outcomes/constants/delivery-outcome-options";
import { deliveryOutcomesMock } from "@/features/delivery-outcomes/data/delivery-outcomes.mock";
import type { DeliveryOutcome } from "@/features/delivery-outcomes/types/delivery-outcome.type";
import type { InitialScreening } from "@/features/initial-screening/types/initial-screening.type";
import { laborMonitoringMock } from "@/features/labor-monitoring/data/labor-monitoring.mock";
import type { LaborMonitoringEntry } from "@/features/labor-monitoring/types/labor-monitoring.type";
import { newbornOutcomeConfig } from "@/features/newborn-outcomes/constants/newborn-outcome-options";
import { newbornOutcomesMock } from "@/features/newborn-outcomes/data/newborn-outcomes.mock";
import type { NewbornOutcome } from "@/features/newborn-outcomes/types/newborn-outcome.type";
import { readPatientsMockStorage } from "@/features/patients/api/patient-mock-storage";
import { readPatientWorkflowMockStorage } from "@/features/patients/api/patient-workflow-mock-api";
import type { PatientWorkflowStatus } from "@/features/patients/types/patient-workflow.type";
import type { Patient } from "@/features/patients/types/patient.type";

import type { DashboardActivity } from "../types/dashboard-activity.type";

const INITIAL_SCREENING_STORAGE_KEY = "maternity_initial_screenings_mock_v1";

const LABOR_MONITORING_STORAGE_KEY = "maternity_labor_monitoring_mock_v1";

const CLINICAL_ACTION_STORAGE_KEY = "maternity_clinical_actions_mock_v1";

const DELIVERY_OUTCOME_STORAGE_KEY = "maternity_delivery_outcomes_mock_v1";

const NEWBORN_OUTCOME_STORAGE_KEY = "maternity_newborn_outcomes_mock_v1";

function delay(milliseconds = 400) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

function readRecordStorage<T>(storageKey: string, fallbackValue: T): T {
  const rawData = localStorage.getItem(storageKey);

  if (!rawData) {
    return fallbackValue;
  }

  try {
    const parsedData: unknown = JSON.parse(rawData);

    if (
      !parsedData ||
      typeof parsedData !== "object" ||
      Array.isArray(parsedData)
    ) {
      return fallbackValue;
    }

    return parsedData as T;
  } catch {
    return fallbackValue;
  }
}

function createPatientReference(patient: Patient) {
  return {
    id: patient.id,
    fullName: patient.fullName,
  };
}

function createInitialScreeningActivities(
  patients: Patient[],
  workflows: Record<string, PatientWorkflowStatus>,
  screenings: Record<string, InitialScreening>,
): DashboardActivity[] {
  return patients.flatMap<DashboardActivity>((patient): DashboardActivity[] => {
    const workflow = workflows[patient.id];

    if (!workflow?.hasInitialScreening) {
      return [];
    }

    const screening = screenings[patient.id];

    if (screening) {
      const riskLabel = riskCategoryConfig[screening.riskCategory].label;

      const activity: DashboardActivity = {
        id: screening.id,
        type: "initial_screening",

        patient: createPatientReference(patient),

        occurredAt: screening.screenedAt,

        title: "Skrining awal diselesaikan",

        description:
          `Hasil skrining awal tercatat sebagai ${riskLabel} ` +
          `dengan skor ${screening.riskScore}.`,

        recordedBy: {
          id: screening.screenedBy.id,
          name: screening.screenedBy.name,
        },

        risk: {
          score: screening.riskScore,
          category: screening.riskCategory,
        },
      };

      return [activity];
    }

    const fallbackActivity: DashboardActivity = {
      id: workflow.initialScreeningId ?? `initial-screening-${patient.id}`,

      type: "initial_screening",

      patient: createPatientReference(patient),

      occurredAt: workflow.initialScreeningCompletedAt ?? workflow.updatedAt,

      title: "Skrining awal diselesaikan",

      description:
        "Pengkajian awal pasien telah dicatat dan tahap " +
        "pemantauan persalinan telah dibuka.",

      recordedBy: null,

      risk: null,
    };

    return [fallbackActivity];
  });
}

function createLaborMonitoringActivities(
  patientMap: Map<string, Patient>,
  entriesByPatient: Record<string, LaborMonitoringEntry[]>,
): DashboardActivity[] {
  const entries = Object.values(entriesByPatient).flat();

  return entries.flatMap<DashboardActivity>((entry): DashboardActivity[] => {
    const patient = patientMap.get(entry.patientId);

    if (!patient) {
      return [];
    }

    const activity: DashboardActivity = {
      id: entry.id,

      type: "labor_monitoring",

      patient: createPatientReference(patient),

      occurredAt: entry.recordedAt,

      title: "Pemantauan persalinan ditambahkan",

      description:
        `Pembukaan ${entry.cervicalDilationCm} cm, ` +
        `DJJ ${entry.fetalHeartRate} x/menit, dan ` +
        `tekanan darah ` +
        `${entry.vitalSigns.systolicBloodPressure}/` +
        `${entry.vitalSigns.diastolicBloodPressure} mmHg.`,

      recordedBy: {
        id: entry.recordedBy.id,
        name: entry.recordedBy.name,
      },

      risk: {
        score: entry.riskScore,
        category: entry.riskCategory,
      },
    };

    return [activity];
  });
}

function createClinicalActionActivities(
  patientMap: Map<string, Patient>,
  actionsByPatient: Record<string, ClinicalAction[]>,
): DashboardActivity[] {
  const actions = Object.values(actionsByPatient).flat();

  return actions.flatMap<DashboardActivity>((action): DashboardActivity[] => {
    const patient = patientMap.get(action.patientId);

    if (!patient) {
      return [];
    }

    const decisionLabel =
      clinicalDecisionLabelMap[action.clinicalDecision.type];

    const laboratoryText =
      action.laboratoryResults.length > 0
        ? `${action.laboratoryResults.length} hasil laboratorium dicatat.`
        : "Tidak ada hasil laboratorium.";

    const activity: DashboardActivity = {
      id: action.id,

      type: "clinical_action",

      patient: createPatientReference(patient),

      occurredAt: action.recordedAt,

      title: "Tindakan klinis ditambahkan",

      description: `${decisionLabel}. ${laboratoryText}`,

      recordedBy: {
        id: action.recordedBy.id,
        name: action.recordedBy.name,
      },

      risk: null,
    };

    return [activity];
  });
}

function createDeliveryOutcomeActivities(
  patientMap: Map<string, Patient>,
  outcomesByPatient: Record<string, DeliveryOutcome>,
): DashboardActivity[] {
  return Object.values(outcomesByPatient).flatMap<DashboardActivity>(
    (outcome): DashboardActivity[] => {
      const patient = patientMap.get(outcome.patientId);

      if (!patient) {
        return [];
      }

      const outcomeConfig = deliveryOutcomeConfig[outcome.outcomeType];

      const activity: DashboardActivity = {
        id: outcome.id,

        type: "delivery_outcome",

        patient: createPatientReference(patient),

        occurredAt: outcome.recordedAt,

        title: "Luaran persalinan dicatat",

        description:
          `Metode persalinan tercatat sebagai ` + `${outcomeConfig.label}.`,

        recordedBy: {
          id: outcome.recordedBy.id,
          name: outcome.recordedBy.name,
        },

        risk: null,
      };

      return [activity];
    },
  );
}

function createNewbornOutcomeActivities(
  patientMap: Map<string, Patient>,
  outcomesByPatient: Record<string, NewbornOutcome>,
): DashboardActivity[] {
  return Object.values(outcomesByPatient).flatMap<DashboardActivity>(
    (outcome): DashboardActivity[] => {
      const patient = patientMap.get(outcome.patientId);

      if (!patient) {
        return [];
      }

      const outcomeConfig = newbornOutcomeConfig[outcome.outcomeType];

      const description =
        outcome.outcomeType === "apgar"
          ? `${outcomeConfig.label} tercatat ` +
            `${outcome.apgarScore} dari 10.`
          : `${outcomeConfig.label} telah dicatat.`;

      const activity: DashboardActivity = {
        id: outcome.id,

        type: "newborn_outcome",

        patient: createPatientReference(patient),

        occurredAt: outcome.recordedAt,

        title: "Luaran kelahiran bayi dicatat",

        description,

        recordedBy: {
          id: outcome.recordedBy.id,
          name: outcome.recordedBy.name,
        },

        risk: null,
      };

      return [activity];
    },
  );
}

export async function getDashboardActivitiesMock(
  limit = 8,
): Promise<DashboardActivity[]> {
  await delay();

  const patients = readPatientsMockStorage();

  const patientMap = new Map<string, Patient>(
    patients.map((patient) => [patient.id, patient]),
  );

  const workflows = readPatientWorkflowMockStorage();

  const screenings = readRecordStorage<Record<string, InitialScreening>>(
    INITIAL_SCREENING_STORAGE_KEY,
    {},
  );

  const laborMonitoringEntries = readRecordStorage<
    Record<string, LaborMonitoringEntry[]>
  >(LABOR_MONITORING_STORAGE_KEY, laborMonitoringMock);

  const clinicalActions = readRecordStorage<Record<string, ClinicalAction[]>>(
    CLINICAL_ACTION_STORAGE_KEY,
    clinicalActionsMock,
  );

  const deliveryOutcomes = readRecordStorage<Record<string, DeliveryOutcome>>(
    DELIVERY_OUTCOME_STORAGE_KEY,
    deliveryOutcomesMock,
  );

  const newbornOutcomes = readRecordStorage<Record<string, NewbornOutcome>>(
    NEWBORN_OUTCOME_STORAGE_KEY,
    newbornOutcomesMock,
  );

  const activities: DashboardActivity[] = [
    ...createInitialScreeningActivities(patients, workflows, screenings),

    ...createLaborMonitoringActivities(patientMap, laborMonitoringEntries),

    ...createClinicalActionActivities(patientMap, clinicalActions),

    ...createDeliveryOutcomeActivities(patientMap, deliveryOutcomes),

    ...createNewbornOutcomeActivities(patientMap, newbornOutcomes),
  ];

  const normalizedLimit = Math.min(Math.max(Math.trunc(limit), 1), 20);

  return activities
    .sort(
      (firstActivity, secondActivity) =>
        new Date(secondActivity.occurredAt).getTime() -
        new Date(firstActivity.occurredAt).getTime(),
    )
    .slice(0, normalizedLimit);
}
