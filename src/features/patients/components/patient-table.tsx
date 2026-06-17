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
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nama Pasien</TableHead>

          <TableHead className="hidden md:table-cell">Usia</TableHead>

          <TableHead className="hidden lg:table-cell">Status</TableHead>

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

          const patientAge = calculateAgeFromDateOfBirth(patient.dateOfBirth);

          return (
            <TableRow key={patient.id}>
              <TableCell>
                <div className="min-w-44">
                  <p className="font-semibold text-slate-900">
                    {patient.fullName}
                  </p>

                  <div className="mt-1 space-y-1 text-xs text-slate-500 md:hidden">
                    <p>
                      {patientAge} tahun
                      {" · "}
                      {statusConfig.label}
                    </p>

                    <p>{getLastAssessmentText(patient)}</p>
                  </div>
                </div>
              </TableCell>

              <TableCell className="hidden md:table-cell">
                <span className="whitespace-nowrap text-sm text-slate-700">
                  {patientAge} tahun
                </span>
              </TableCell>

              <TableCell className="hidden lg:table-cell">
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
                    className="inline-flex h-9 items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    Detail
                  </Link>
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
