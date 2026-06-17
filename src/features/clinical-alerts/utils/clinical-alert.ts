import type { PatientListItem } from "@/features/patients/types/patient-list.type";

import { clinicalAlertConfig } from "../constants/clinical-alert-config";
import type {
  ClinicalAlert,
  ClinicalAlertCode,
  ClinicalAttentionLevel,
  ClinicalAttentionSummary,
} from "../types/clinical-alert.type";

const clinicalAlertOrder: ClinicalAlertCode[] = [
  "high_risk_latest",
  "moderate_risk_latest",
  "monitoring_not_started",
  "delivery_outcome_pending",
  "newborn_outcome_pending",
];

const clinicalAlertScore: Record<ClinicalAlertCode, number> = {
  high_risk_latest: 100,
  moderate_risk_latest: 60,
  monitoring_not_started: 35,
  delivery_outcome_pending: 20,
  newborn_outcome_pending: 20,
};

function getAttentionLevel(score: number): ClinicalAttentionLevel | null {
  if (score >= 100) {
    return "high";
  }

  if (score >= 60) {
    return "medium";
  }

  if (score > 0) {
    return "attention";
  }

  return null;
}

export function getClinicalAlertsFromCodes(
  codes: ClinicalAlertCode[],
): ClinicalAlert[] {
  const uniqueCodes = Array.from(new Set(codes));

  return clinicalAlertOrder
    .filter((code) => uniqueCodes.includes(code))
    .map((code) => {
      const config = clinicalAlertConfig[code];

      const severity =
        code === "high_risk_latest"
          ? "critical"
          : code === "moderate_risk_latest" || code === "monitoring_not_started"
            ? "warning"
            : "info";

      return {
        code,
        severity,
        label: config.label,
        description: config.description,
      };
    });
}

export function buildClinicalAttentionSummary(
  patient: PatientListItem,
): ClinicalAttentionSummary {
  const alertCodes: ClinicalAlertCode[] = [];

  if (patient.latestRisk?.category === "high_risk") {
    alertCodes.push("high_risk_latest");
  }

  if (patient.latestRisk?.category === "moderate_risk") {
    alertCodes.push("moderate_risk_latest");
  }

  const isActive = patient.journey.status === "active";

  if (
    isActive &&
    patient.journey.hasInitialScreening &&
    patient.journey.monitoringEntryCount === 0
  ) {
    alertCodes.push("monitoring_not_started");
  }

  if (
    isActive &&
    patient.journey.monitoringEntryCount > 0 &&
    !patient.journey.hasDeliveryOutcome
  ) {
    alertCodes.push("delivery_outcome_pending");
  }

  if (
    isActive &&
    patient.journey.hasDeliveryOutcome &&
    !patient.journey.hasNewbornOutcome
  ) {
    alertCodes.push("newborn_outcome_pending");
  }

  const alerts = getClinicalAlertsFromCodes(alertCodes);

  const score = alertCodes.reduce(
    (total, code) => total + clinicalAlertScore[code],
    0,
  );

  return {
    level: getAttentionLevel(score),

    score,

    alerts,
  };
}
