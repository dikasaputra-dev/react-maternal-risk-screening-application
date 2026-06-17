import { Link } from "react-router-dom";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { RiskBadge } from "@/features/clinical-risk/components/risk-badge";
import { patientRoutes } from "@/features/patients/constants/patient-routes";
import { formatDateTime } from "@/lib/date";

import { usePriorityPatients } from "../hooks/use-priority-patients";
import type { PriorityPatient } from "../types/priority-patient.type";

function getCurrentStage(item: PriorityPatient) {
  const { patient } = item;

  if (!patient.journey.hasInitialScreening) {
    return "Skrining awal";
  }

  if (
    patient.journey.hasDeliveryOutcome &&
    !patient.journey.hasNewbornOutcome
  ) {
    return "Luaran bayi";
  }

  if (patient.journey.monitoringEntryCount === 0) {
    return "Mulai pemantauan";
  }

  if (!patient.journey.hasDeliveryOutcome) {
    return "Pemantauan";
  }

  return "Pelayanan aktif";
}

export function PriorityPatientTable() {
  const priorityQuery = usePriorityPatients(5);

  if (priorityQuery.isLoading) {
    return <TableSkeleton rows={5} columns={5} />;
  }

  if (priorityQuery.isError) {
    return (
      <ErrorState
        title="Pasien prioritas gagal dimuat"
        description="Daftar pasien yang membutuhkan perhatian belum dapat ditampilkan."
      />
    );
  }

  const priorityPatients = priorityQuery.data ?? [];

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>Pasien yang Memerlukan Perhatian</CardTitle>

            <CardDescription>
              Maksimal lima pasien berdasarkan risiko dan tahapan pelayanan.
            </CardDescription>
          </div>

          <Link
            to="/patients?journey_status=active"
            className="text-sm font-medium text-[#23736C] hover:text-[#1d5f59] hover:underline"
          >
            Lihat semua pasien
          </Link>
        </div>
      </CardHeader>

      <CardContent>
        {priorityPatients.length === 0 ? (
          <EmptyState
            title="Tidak ada pasien prioritas"
            description="Saat ini tidak ada pasien aktif yang memerlukan perhatian tambahan."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pasien</TableHead>

                <TableHead>Risiko</TableHead>

                <TableHead>Tahap Saat Ini</TableHead>

                <TableHead>Diperbarui</TableHead>

                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {priorityPatients.map((item) => {
                const { patient } = item;

                return (
                  <TableRow key={patient.id}>
                    <TableCell>
                      <p className="font-semibold text-slate-900">
                        {patient.fullName}
                      </p>
                    </TableCell>

                    <TableCell>
                      <RiskBadge
                        category={patient.latestRisk?.category}
                        score={patient.latestRisk?.score}
                        showScore
                      />
                    </TableCell>

                    <TableCell>
                      <span className="text-sm text-slate-700">
                        {getCurrentStage(item)}
                      </span>
                    </TableCell>

                    <TableCell>
                      <span className="whitespace-nowrap text-sm text-slate-500">
                        {formatDateTime(patient.updatedAt)}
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
        )}
      </CardContent>
    </Card>
  );
}
