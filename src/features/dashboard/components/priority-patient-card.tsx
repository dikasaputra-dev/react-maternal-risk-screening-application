import { Link } from "react-router-dom";

import { ClinicalAlertIndicators } from "@/features/clinical-alerts/components/clinical-alert-indicators";
import { clinicalAttentionLevelConfig } from "@/features/clinical-alerts/constants/clinical-alert-config";
import { RiskBadge } from "@/features/clinical-risk/components/risk-badge";
import { patientRoutes } from "@/features/patients/constants/patient-routes";
import { formatDateTime } from "@/lib/date";
import { cn } from "@/lib/utils";

import type { PriorityPatient } from "../types/priority-patient.type";

type PriorityPatientCardProps = {
  item: PriorityPatient;
};

function getPriorityActionRoute(item: PriorityPatient) {
  const { patient } = item;

  if (!patient.journey.hasInitialScreening) {
    return patientRoutes.initialScreening(patient.id);
  }

  if (
    patient.journey.hasDeliveryOutcome &&
    !patient.journey.hasNewbornOutcome
  ) {
    return patientRoutes.newbornOutcome(patient.id);
  }

  return patientRoutes.laborMonitoring(patient.id);
}

function getPriorityActionLabel(item: PriorityPatient) {
  const { patient } = item;

  if (!patient.journey.hasInitialScreening) {
    return "Mulai Skrining";
  }

  if (
    patient.journey.hasDeliveryOutcome &&
    !patient.journey.hasNewbornOutcome
  ) {
    return "Catat Luaran Bayi";
  }

  return "Buka Pemantauan";
}

export function PriorityPatientCard({ item }: PriorityPatientCardProps) {
  const { patient, attention } = item;

  const attentionConfig = clinicalAttentionLevelConfig[attention.level];

  const lastAssessedAt = patient.latestRisk?.assessedAt ?? patient.updatedAt;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-slate-900">
            {patient.fullName}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Terakhir diperbarui {formatDateTime(lastAssessedAt)}
          </p>
        </div>

        <span
          className={cn(
            "inline-flex self-start rounded-full border px-2.5 py-1 text-xs font-semibold",
            attentionConfig.className,
          )}
        >
          {attentionConfig.label}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <RiskBadge
          category={patient.latestRisk?.category}
          score={patient.latestRisk?.score}
          showScore
        />

        <span className="text-xs text-slate-500">
          Priority score UI:{" "}
          <span className="font-semibold text-slate-700">
            {attention.score}
          </span>
        </span>
      </div>

      <div className="mt-4">
        <ClinicalAlertIndicators alerts={attention.alerts} maxVisible={4} />
      </div>

      <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium text-slate-600">
            Progress Dokumentasi
          </p>

          <p className="text-xs font-semibold text-slate-800">
            {patient.journey.completionPercentage}%
          </p>
        </div>

        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          aria-label={`Progress dokumentasi ${patient.fullName}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={patient.journey.completionPercentage}
        >
          <div
            className="h-full rounded-full bg-blue-600"
            style={{
              width: `${patient.journey.completionPercentage}%`,
            }}
          />
        </div>

        <p className="mt-2 text-xs text-slate-500">
          {patient.journey.monitoringEntryCount} pemantauan
          {" · "}
          {patient.journey.clinicalActionCount} tindakan
        </p>
      </div>

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Link
          to={patientRoutes.detail(patient.id)}
          className="inline-flex h-9 items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          Ringkasan
        </Link>

        <Link
          to={getPriorityActionRoute(item)}
          className="inline-flex h-9 items-center justify-center rounded-xl bg-blue-600 px-3 text-sm font-medium text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          {getPriorityActionLabel(item)}
        </Link>
      </div>
    </article>
  );
}
