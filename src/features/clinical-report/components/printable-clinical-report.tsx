import type { ReactNode } from "react";

import { ClinicalAlertIndicators } from "@/features/clinical-alerts/components/clinical-alert-indicators";
import { clinicalAttentionLevelConfig } from "@/features/clinical-alerts/constants/clinical-alert-config";
import { RiskBadge } from "@/features/clinical-risk/components/risk-badge";
import { riskSourceLabelMap } from "@/features/clinical-risk/constants/risk-config";
import {
  clinicalTimelineEventConfig,
  journeyMilestoneStatusConfig,
  patientJourneyStatusConfig,
} from "@/features/patient-journey/constants/patient-journey-config";
import { formatDateTime } from "@/lib/date";
import { cn } from "@/lib/utils";

import type { PatientHandoverReport } from "../types/patient-handover-report.type";

type PrintableClinicalReportProps = {
  report: PatientHandoverReport;
};

function ReportSection({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "print-break-inside-avoid rounded-2xl border border-slate-200 bg-white p-5",
        className,
      )}
    >
      <div className="border-b border-slate-200 pb-3">
        <h2 className="text-base font-bold text-slate-950">{title}</h2>

        {description && (
          <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
        )}
      </div>

      <div className="pt-4">{children}</div>
    </section>
  );
}

function ReportField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>

      <dd className="mt-1 text-sm font-semibold text-slate-900">{value}</dd>
    </div>
  );
}

function ClinicalEventSnapshot({
  title,
  event,
}: {
  title: string;

  event: PatientHandoverReport["clinical"]["latestMonitoring"];
}) {
  if (!event) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
        <p className="text-sm font-semibold text-slate-700">{title}</p>

        <p className="mt-1 text-xs text-slate-500">Data belum tersedia.</p>
      </div>
    );
  }

  return (
    <div className="print-break-inside-avoid rounded-xl border border-slate-200 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-950">{title}</p>

          <p className="mt-1 text-xs text-slate-500">
            {formatDateTime(event.occurredAt)}
          </p>
        </div>

        {event.risk && (
          <RiskBadge
            category={event.risk.category}
            score={event.risk.score}
            showScore
          />
        )}
      </div>

      <p className="mt-3 text-sm leading-6 text-slate-700">
        {event.description}
      </p>

      {event.details.length > 0 && (
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {event.details.map((detail) => (
            <ReportField
              key={`${detail.label}-${detail.value}`}
              label={detail.label}
              value={detail.value}
            />
          ))}
        </dl>
      )}

      {event.recordedBy && (
        <p className="mt-3 text-xs text-slate-500">
          Dicatat oleh{" "}
          <span className="font-semibold text-slate-700">
            {event.recordedBy}
          </span>
        </p>
      )}
    </div>
  );
}

export function PrintableClinicalReport({
  report,
}: PrintableClinicalReportProps) {
  const journeyStatus = patientJourneyStatusConfig[report.journey.status];

  const attentionConfig = report.attention.level
    ? clinicalAttentionLevelConfig[report.attention.level]
    : null;

  return (
    <article className="print-report mx-auto max-w-5xl space-y-5 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
      <header className="print-break-inside-avoid border-b-2 border-slate-900 pb-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
              MaternityCare
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
              Laporan Klinis dan Serah-Terima Pasien
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Laporan read-only berdasarkan data yang telah dicatat di dalam
              sistem.
            </p>
          </div>

          <dl className="text-left text-xs text-slate-600 sm:text-right">
            <div>
              <dt className="font-medium">Dibuat Pada</dt>

              <dd className="mt-1">{formatDateTime(report.generatedAt)}</dd>
            </div>

            <div className="mt-3">
              <dt className="font-medium">ID Pasien</dt>

              <dd className="mt-1 break-all">{report.patient.id}</dd>
            </div>
          </dl>
        </div>
      </header>

      <ReportSection
        title="Identitas Pasien"
        description="Data identitas utama pasien."
      >
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <ReportField label="Nama" value={report.patient.fullName} />

          <ReportField
            label="Tanggal Lahir"
            value={report.patient.dateOfBirth}
          />

          <ReportField label="Usia" value={`${report.patient.age} tahun`} />

          <ReportField label="Agama" value={report.patient.religion} />

          <ReportField label="Pendidikan" value={report.patient.education} />

          <ReportField label="Pekerjaan" value={report.patient.occupation} />

          <ReportField label="Ras" value={report.patient.race} />

          <ReportField
            label="Data Terakhir Diperbarui"
            value={formatDateTime(report.patient.updatedAt)}
          />
        </dl>
      </ReportSection>

      <ReportSection
        title="Status Pelayanan"
        description="Status workflow dan kelengkapan dokumentasi pasien."
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <ReportField label="Status" value={journeyStatus.label} />

          <ReportField
            label="Kelengkapan"
            value={`${report.journey.completionPercentage}%`}
          />

          <ReportField
            label="Jumlah Pemantauan"
            value={report.journey.monitoringEntryCount}
          />

          <ReportField
            label="Jumlah Tindakan"
            value={report.journey.clinicalActionCount}
          />
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between gap-4 text-xs">
            <span className="font-medium text-slate-600">
              Progress Dokumentasi
            </span>

            <span className="font-bold text-slate-900">
              {report.journey.documentedMilestones}/
              {report.journey.totalMilestones}
            </span>
          </div>

          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-blue-600"
              style={{
                width: `${report.journey.completionPercentage}%`,
              }}
            />
          </div>
        </div>

        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {report.journey.milestones.map((milestone) => (
            <ReportField
              key={milestone.key}
              label={milestone.label}
              value={journeyMilestoneStatusConfig[milestone.status].label}
            />
          ))}
        </dl>
      </ReportSection>

      <ReportSection
        title="Risiko dan Indikator Perhatian"
        description="Hasil risiko terbaru dan indikator operasional yang perlu ditinjau."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-medium text-slate-500">Risiko Terbaru</p>

            <div className="mt-3">
              <RiskBadge
                category={report.clinical.latestRisk?.category}
                score={report.clinical.latestRisk?.score}
                showScore
              />
            </div>

            {report.clinical.latestRisk && (
              <div className="mt-3 space-y-1 text-xs text-slate-500">
                <p>
                  Sumber:{" "}
                  {riskSourceLabelMap[report.clinical.latestRisk.source]}
                </p>

                <p>
                  Dinilai pada{" "}
                  {formatDateTime(report.clinical.latestRisk.assessedAt)}
                </p>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-medium text-slate-500">
              Level Perhatian
            </p>

            <p className="mt-2 text-sm font-bold text-slate-900">
              {attentionConfig
                ? attentionConfig.label
                : "Tidak Ada Antrean Perhatian"}
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              {attentionConfig
                ? attentionConfig.description
                : "Tidak ada indikator perhatian operasional yang aktif."}
            </p>

            {report.attention.level && (
              <p className="mt-2 text-xs text-slate-500">
                Priority score UI: {report.attention.score}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <ClinicalAlertIndicators
            alerts={report.attention.alerts}
            maxVisible={10}
          />
        </div>

        {report.attention.alerts.length > 0 && (
          <ul className="mt-4 space-y-2">
            {report.attention.alerts.map((alert) => (
              <li
                key={alert.code}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <p className="text-sm font-semibold text-slate-900">
                  {alert.label}
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-600">
                  {alert.description}
                </p>
              </li>
            ))}
          </ul>
        )}
      </ReportSection>

      <ReportSection
        title="Snapshot Klinis Terbaru"
        description="Pemantauan dan tindakan terakhir yang tersedia."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <ClinicalEventSnapshot
            title="Pemantauan Terakhir"
            event={report.clinical.latestMonitoring}
          />

          <ClinicalEventSnapshot
            title="Tindakan Terakhir"
            event={report.clinical.latestClinicalAction}
          />
        </div>
      </ReportSection>

      <ReportSection
        title="Luaran Pasien"
        description="Luaran persalinan dan kelahiran bayi yang telah dicatat."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <ClinicalEventSnapshot
            title="Luaran Persalinan"
            event={report.clinical.deliveryOutcome}
          />

          <ClinicalEventSnapshot
            title="Luaran Kelahiran Bayi"
            event={report.clinical.newbornOutcome}
          />
        </div>
      </ReportSection>

      <ReportSection
        title="Clinical Timeline"
        description="Urutan aktivitas pelayanan dari yang paling baru."
        className="print-break-before"
      >
        {report.timeline.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <p className="text-sm font-semibold text-slate-700">
              Belum ada aktivitas klinis
            </p>
          </div>
        ) : (
          <ol className="space-y-4">
            {report.timeline.map((event, index) => {
              const eventConfig = clinicalTimelineEventConfig[event.type];

              return (
                <li
                  key={`${event.type}-${event.id}`}
                  className="print-break-inside-avoid rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {index + 1}. {eventConfig.label}
                      </p>

                      <p className="mt-2 text-sm font-bold text-slate-950">
                        {event.title}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {formatDateTime(event.occurredAt)}
                      </p>
                    </div>

                    {event.risk && (
                      <RiskBadge
                        category={event.risk.category}
                        score={event.risk.score}
                        showScore
                      />
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-6 text-slate-700">
                    {event.description}
                  </p>

                  {event.details.length > 0 && (
                    <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {event.details.map((detail) => (
                        <ReportField
                          key={`${detail.label}-${detail.value}`}
                          label={detail.label}
                          value={detail.value}
                        />
                      ))}
                    </dl>
                  )}

                  {event.recordedBy && (
                    <p className="mt-3 text-xs text-slate-500">
                      Dicatat oleh{" "}
                      <span className="font-semibold text-slate-700">
                        {event.recordedBy}
                      </span>
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </ReportSection>

      <footer className="print-break-inside-avoid border-t border-slate-300 pt-4">
        <p className="text-xs leading-5 text-slate-500">
          Dokumen ini dibuat dari data yang tersedia pada sistem MaternityCare.
          Dokumen tidak menggantikan rekam medis resmi, pemeriksaan langsung,
          atau keputusan klinis tenaga medis.
        </p>
      </footer>
    </article>
  );
}
