export type ClinicalAlertCode =
  | "high_risk_latest"
  | "moderate_risk_latest"
  | "monitoring_not_started"
  | "delivery_outcome_pending"
  | "newborn_outcome_pending";

export type ClinicalAlertSeverity = "critical" | "warning" | "info";

export type ClinicalAttentionLevel = "high" | "medium" | "attention";

export type ClinicalAlert = {
  code: ClinicalAlertCode;
  severity: ClinicalAlertSeverity;
  label: string;
  description: string;
};

export type ClinicalAttentionSummary = {
  level: ClinicalAttentionLevel | null;
  score: number;
  alerts: ClinicalAlert[];
};
