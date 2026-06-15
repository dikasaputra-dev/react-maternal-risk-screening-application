import { buildClinicalAttentionSummary } from "@/features/clinical-alerts/utils/clinical-alert";
import { readPatientsMockStorage } from "@/features/patients/api/patient-mock-storage";
import { readPatientWorkflowMockStorage } from "@/features/patients/api/patient-workflow-mock-api";
import { createDefaultPatientWorkflow } from "@/features/patients/data/patient-workflow.mock";
import { buildPatientListItem } from "@/features/patients/utils/patient-list";

import type { PriorityPatient } from "../types/priority-patient.type";

function delay(milliseconds = 400) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

function getPatientPriorityTimestamp(priorityPatient: PriorityPatient) {
  const timestamp =
    priorityPatient.patient.latestRisk?.assessedAt ??
    priorityPatient.patient.updatedAt;

  return new Date(timestamp).getTime();
}

export async function getPriorityPatientsMock(
  limit = 6,
): Promise<PriorityPatient[]> {
  await delay();

  const patients = readPatientsMockStorage();

  const workflows = readPatientWorkflowMockStorage();

  const priorityPatients = patients.flatMap((patient) => {
    const workflow =
      workflows[patient.id] ?? createDefaultPatientWorkflow(patient.id);

    const patientListItem = buildPatientListItem(patient, workflow);

    if (patientListItem.journey.status !== "active") {
      return [];
    }

    const attention = buildClinicalAttentionSummary(patientListItem);

    const level = attention.level;

    if (!level) {
      return [];
    }

    return [
      {
        patient: patientListItem,

        attention: {
          level,
          score: attention.score,
          alerts: attention.alerts,
        },
      },
    ];
  });

  const normalizedLimit = Math.min(Math.max(Math.trunc(limit), 1), 20);

  return priorityPatients
    .sort((firstPatient, secondPatient) => {
      const scoreDifference =
        secondPatient.attention.score - firstPatient.attention.score;

      if (scoreDifference !== 0) {
        return scoreDifference;
      }

      return (
        getPatientPriorityTimestamp(secondPatient) -
        getPatientPriorityTimestamp(firstPatient)
      );
    })
    .slice(0, normalizedLimit);
}
