import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RiskBadge } from "@/features/clinical-risk/components/risk-badge";
import { patientJourneyStatusConfig } from "@/features/patient-journey/constants/patient-journey-config";
import { calculateAgeFromDateOfBirth, formatDateTime } from "@/lib/date";

import { patientRoutes } from "../constants/patient-routes";
import type { PatientListItem } from "../types/patient-list.type";

type PatientTableProps = {
  patients: PatientListItem[];
  hasActiveFilters?: boolean;
};

function getLastAssessmentText(patient: PatientListItem) {
  if (!patient.latestRisk?.assessedAt) {
    return "Belum dinilai";
  }

  return formatDateTime(patient.latestRisk.assessedAt);
}

export function PatientTable({
  patients,
  hasActiveFilters = false,
}: PatientTableProps) {
  if (patients.length === 0) {
    return (
      <EmptyState
        title={
          hasActiveFilters ? "Pasien tidak ditemukan" : "Belum ada data pasien"
        }
        description={
          hasActiveFilters
            ? "Tidak ada pasien yang sesuai dengan pencarian atau filter risiko."
            : "Data pasien akan tampil setelah pasien pertama ditambahkan."
        }
      />
    );
  }

  return (
    <>
      <div className="space-y-3 md:hidden">
        {patients.map((patient) => {
          const statusConfig =
            patientJourneyStatusConfig[patient.journey.status];

          const patientAge = calculateAgeFromDateOfBirth(patient.dateOfBirth);

          return (
            <article
              key={patient.id}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-slate-950">
                    {patient.fullName}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {patientAge} tahun - {statusConfig.label}
                  </p>
                </div>

                <Badge variant={statusConfig.badgeVariant}>
                  {statusConfig.label}
                </Badge>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Risiko terakhir
                  </p>

                  <div className="mt-1">
                    <RiskBadge
                      category={patient.latestRisk?.category}
                      score={patient.latestRisk?.score}
                      showScore
                    />
                  </div>
                </div>

                <Link
                  to={patientRoutes.detail(patient.id)}
                  className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#23736C] focus-visible:ring-offset-2"
                >
                  Lihat Detail
                </Link>
              </div>

              <p className="mt-3 text-xs text-slate-500">
                Penilaian terakhir: {getLastAssessmentText(patient)}
              </p>
            </article>
          );
        })}
      </div>

      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Pasien</TableHead>

              <TableHead>Usia</TableHead>

              <TableHead>Status</TableHead>

              <TableHead>Risiko Terakhir</TableHead>

              <TableHead className="hidden xl:table-cell">
                Penilaian Terakhir
              </TableHead>

              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {patients.map((patient) => {
              const statusConfig =
                patientJourneyStatusConfig[patient.journey.status];

              const patientAge = calculateAgeFromDateOfBirth(
                patient.dateOfBirth,
              );

              return (
                <TableRow key={patient.id}>
                  <TableCell>
                    <div className="min-w-44">
                      <p className="font-semibold text-slate-900">
                        {patient.fullName}
                      </p>
                    </div>
                  </TableCell>

                  <TableCell>
                    <span className="whitespace-nowrap text-sm text-slate-700">
                      {patientAge} tahun
                    </span>
                  </TableCell>

                  <TableCell>
                    <Badge variant={statusConfig.badgeVariant}>
                      {statusConfig.label}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <RiskBadge
                      category={patient.latestRisk?.category}
                      score={patient.latestRisk?.score}
                      showScore
                    />
                  </TableCell>

                  <TableCell className="hidden xl:table-cell">
                    <span className="whitespace-nowrap text-sm text-slate-500">
                      {getLastAssessmentText(patient)}
                    </span>
                  </TableCell>

                  <TableCell>
                    <div className="flex justify-end">
                      <Link
                        to={patientRoutes.detail(patient.id)}
                        className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#23736C] focus-visible:ring-offset-2"
                      >
                        Lihat Detail
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
