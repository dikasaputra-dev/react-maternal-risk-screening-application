import { clinicalAttentionLevelConfig } from "@/features/clinical-alerts/constants/clinical-alert-config";
import { riskCategoryConfig } from "@/features/clinical-risk/constants/risk-config";
import {
  journeyMilestoneStatusConfig,
  patientJourneyStatusConfig,
} from "@/features/patient-journey/constants/patient-journey-config";
import { formatDateTime } from "@/lib/date";
import { downloadTextFile } from "@/lib/file-download";

import type { PatientHandoverReport } from "../types/patient-handover-report.type";

type CsvRow = [section: string, field: string, value: string];

function sanitizeFileName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

function createReportFileName(
  report: PatientHandoverReport,
  extension: "csv" | "json",
) {
  const patientName = sanitizeFileName(report.patient.fullName) || "patient";

  const reportDate = report.generatedAt.slice(0, 10);

  return (
    ["clinical-report", patientName, reportDate].join("-") + `.${extension}`
  );
}

function escapeCsvValue(value: string) {
  const normalizedValue = value.replace(/\r?\n/g, " ");

  return `"${normalizedValue.replace(/"/g, '""')}"`;
}

function serializeCsvRows(rows: CsvRow[]) {
  const header: CsvRow = ["Bagian", "Field", "Nilai"];

  return [header, ...rows]
    .map((row) => row.map(escapeCsvValue).join(","))
    .join("\r\n");
}

function addTimelineRows(rows: CsvRow[], report: PatientHandoverReport) {
  report.timeline.forEach((event, index) => {
    const prefix = `Timeline ${index + 1}`;

    rows.push([prefix, "Jenis", event.type]);

    rows.push([prefix, "Judul", event.title]);

    rows.push([prefix, "Waktu", formatDateTime(event.occurredAt)]);

    rows.push([prefix, "Deskripsi", event.description]);

    rows.push([prefix, "Petugas", event.recordedBy ?? "Tidak tersedia"]);

    if (event.risk) {
      rows.push([
        prefix,
        "Risiko",
        `${
          riskCategoryConfig[event.risk.category].label
        } (${event.risk.score})`,
      ]);
    }

    event.details.forEach((detail) => {
      rows.push([prefix, detail.label, detail.value]);
    });
  });
}

function buildCsvRows(report: PatientHandoverReport): CsvRow[] {
  const statusConfig = patientJourneyStatusConfig[report.journey.status];

  const rows: CsvRow[] = [
    ["Metadata", "Dibuat Pada", formatDateTime(report.generatedAt)],

    ["Identitas", "ID Pasien", report.patient.id],

    ["Identitas", "Nama", report.patient.fullName],

    ["Identitas", "Tanggal Lahir", report.patient.dateOfBirth],

    ["Identitas", "Usia", `${report.patient.age} tahun`],

    ["Identitas", "Agama", report.patient.religion],

    ["Identitas", "Pendidikan", report.patient.education],

    ["Identitas", "Pekerjaan", report.patient.occupation],

    ["Identitas", "Ras", report.patient.race],

    ["Workflow", "Status", statusConfig.label],

    ["Workflow", "Kelengkapan", `${report.journey.completionPercentage}%`],

    ["Workflow", "Pemantauan", String(report.journey.monitoringEntryCount)],

    ["Workflow", "Tindakan", String(report.journey.clinicalActionCount)],
  ];

  if (report.clinical.latestRisk) {
    rows.push([
      "Klinis",
      "Risiko Terbaru",
      `${riskCategoryConfig[report.clinical.latestRisk.category].label} (${
        report.clinical.latestRisk.score
      })`,
    ]);

    rows.push([
      "Klinis",
      "Waktu Penilaian Risiko",
      formatDateTime(report.clinical.latestRisk.assessedAt),
    ]);
  } else {
    rows.push(["Klinis", "Risiko Terbaru", "Belum dinilai"]);
  }

  if (report.attention.level) {
    rows.push([
      "Perhatian",
      "Level",
      clinicalAttentionLevelConfig[report.attention.level].label,
    ]);
  }

  report.attention.alerts.forEach((alert, index) => {
    rows.push([
      "Perhatian",
      `Indikator ${index + 1}`,
      `${alert.label}: ${alert.description}`,
    ]);
  });

  report.journey.milestones.forEach((milestone) => {
    rows.push([
      "Milestone",
      milestone.label,
      journeyMilestoneStatusConfig[milestone.status].label,
    ]);
  });

  addTimelineRows(rows, report);

  return rows;
}

export function exportPatientHandoverReportAsCsv(
  report: PatientHandoverReport,
) {
  const csv = serializeCsvRows(buildCsvRows(report));

  downloadTextFile({
    fileName: createReportFileName(report, "csv"),

    content: `\uFEFF${csv}`,

    mimeType: "text/csv;charset=utf-8",
  });
}

export function exportPatientHandoverReportAsJson(
  report: PatientHandoverReport,
) {
  downloadTextFile({
    fileName: createReportFileName(report, "json"),

    content: JSON.stringify(report, null, 2),

    mimeType: "application/json;charset=utf-8",
  });
}
