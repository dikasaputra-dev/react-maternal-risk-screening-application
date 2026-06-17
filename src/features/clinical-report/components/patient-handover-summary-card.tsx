import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ClinicalAlertIndicators } from "@/features/clinical-alerts/components/clinical-alert-indicators";
import { clinicalAttentionLevelConfig } from "@/features/clinical-alerts/constants/clinical-alert-config";
import { RiskBadge } from "@/features/clinical-risk/components/risk-badge";
import { patientJourneyStatusConfig } from "@/features/patient-journey/constants/patient-journey-config";
import { patientRoutes } from "@/features/patients/constants/patient-routes";
import { formatDateTime } from "@/lib/date";
import { cn } from "@/lib/utils";

import type { PatientHandoverReport } from "../types/patient-handover-report.type";

type PatientHandoverSummaryCardProps = {
  report: PatientHandoverReport;
};

function getEventTime(
  event: PatientHandoverReport["clinical"]["latestMonitoring"],
) {
  if (!event) {
    return "Belum tersedia";
  }

  return formatDateTime(event.occurredAt);
}

export function PatientHandoverSummaryCard({
  report,
}: PatientHandoverSummaryCardProps) {
  const journeyStatus = patientJourneyStatusConfig[report.journey.status];

  const attentionConfig = report.attention.level
    ? clinicalAttentionLevelConfig[report.attention.level]
    : null;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle>Ringkasan Serah-Terima</CardTitle>

            <CardDescription>
              Ringkasan read-only untuk membantu pergantian petugas dan
              peninjauan kondisi pasien.
            </CardDescription>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant={journeyStatus.badgeVariant}>
              {journeyStatus.label}
            </Badge>

            {attentionConfig && (
              <span
                className={cn(
                  "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
                  attentionConfig.className,
                )}
              >
                {attentionConfig.label}
              </span>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Risiko Terbaru</p>

            <div className="mt-3">
              <RiskBadge
                category={report.clinical.latestRisk?.category}
                score={report.clinical.latestRisk?.score}
                showScore
              />
            </div>

            <p className="mt-3 text-xs text-slate-500">
              {report.clinical.latestRisk
                ? formatDateTime(report.clinical.latestRisk.assessedAt)
                : "Belum ada penilaian"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Pemantauan Terakhir</p>

            <p className="mt-3 font-semibold text-slate-900">
              {getEventTime(report.clinical.latestMonitoring)}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              {report.journey.monitoringEntryCount} catatan pemantauan
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Tindakan Terakhir</p>

            <p className="mt-3 font-semibold text-slate-900">
              {getEventTime(report.clinical.latestClinicalAction)}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              {report.journey.clinicalActionCount} catatan tindakan
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Kelengkapan Dokumentasi</p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {report.journey.completionPercentage}%
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {report.journey.documentedMilestones} dari{" "}
              {report.journey.totalMilestones} milestone
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 p-4">
          <p className="text-sm font-semibold text-slate-900">
            Indikator Perhatian
          </p>

          <div className="mt-3">
            <ClinicalAlertIndicators
              alerts={report.attention.alerts}
              maxVisible={5}
            />
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-950">
              Laporan Klinis Siap Cetak
            </p>

            <p className="mt-1 text-xs leading-5 text-blue-800">
              Buka halaman laporan untuk mencetak, menyimpan sebagai PDF, atau
              melakukan export.
            </p>
          </div>

          <Link
            to={patientRoutes.report(report.patient.id)}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Buka Laporan Klinis
          </Link>
        </div>

        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">
            Ringkasan bukan keputusan klinis
          </p>

          <p className="mt-1 text-xs leading-5 text-amber-800">
            Informasi pada ringkasan dibuat dari data yang sudah dicatat di
            sistem. Pemeriksaan langsung dan keputusan tenaga medis tetap
            menjadi sumber utama pelayanan.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
