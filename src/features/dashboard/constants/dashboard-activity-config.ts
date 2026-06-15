import type { ClinicalTimelineEventType } from "@/features/patient-journey/types/patient-journey.type";

export type DashboardActivityBadgeVariant =
  | "default"
  | "info"
  | "success"
  | "warning";

export type DashboardActivityConfig = {
  label: string;

  badgeVariant: DashboardActivityBadgeVariant;

  markerClassName: string;
};

export const dashboardActivityConfig: Record<
  ClinicalTimelineEventType,
  DashboardActivityConfig
> = {
  initial_screening: {
    label: "Skrining Awal",
    badgeVariant: "info",
    markerClassName: "border-blue-200 bg-blue-100 text-blue-700",
  },

  labor_monitoring: {
    label: "Pemantauan Persalinan",
    badgeVariant: "info",
    markerClassName: "border-violet-200 bg-violet-100 text-violet-700",
  },

  clinical_action: {
    label: "Tindakan",
    badgeVariant: "warning",
    markerClassName: "border-amber-200 bg-amber-100 text-amber-700",
  },

  delivery_outcome: {
    label: "Luaran Persalinan",
    badgeVariant: "success",
    markerClassName: "border-emerald-200 bg-emerald-100 text-emerald-700",
  },

  newborn_outcome: {
    label: "Luaran Kelahiran Bayi",
    badgeVariant: "success",
    markerClassName: "border-cyan-200 bg-cyan-100 text-cyan-700",
  },
};
