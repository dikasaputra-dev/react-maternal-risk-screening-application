import { type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";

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
import { usePatients } from "@/features/patients/hooks/use-patients";
import { formatDateTime } from "@/lib/date";

export function MonitoringPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") ?? "";

  const patientsQuery = usePatients({
    search: search || undefined,

    page: 1,
    pageSize: 50,

    journeyStatus: "active",
  });

  const monitoringPatients = (patientsQuery.data?.data ?? []).filter(
    (patient) =>
      patient.journey.hasInitialScreening &&
      !patient.journey.hasDeliveryOutcome,
  );

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const nextSearch = String(formData.get("search") ?? "").trim();

    const nextSearchParams = new URLSearchParams();

    if (nextSearch) {
      nextSearchParams.set("search", nextSearch);
    }

    setSearchParams(nextSearchParams);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Worklist Pemantauan</CardTitle>

        <CardDescription>
          Pasien aktif yang sudah menyelesaikan skrining awal dan belum memiliki
          luaran persalinan.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="space-y-5">
          <form
            key={search}
            onSubmit={handleSearch}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <label className="flex-1">
              <span className="sr-only">Cari pasien</span>

              <input
                type="search"
                name="search"
                defaultValue={search}
                placeholder="Cari nama pasien..."
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </label>

            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Cari
            </button>
          </form>

          {patientsQuery.isLoading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : patientsQuery.isError ? (
            <ErrorState
              title="Worklist gagal dimuat"
              description="Data pasien pemantauan belum dapat ditampilkan."
            />
          ) : monitoringPatients.length === 0 ? (
            <EmptyState
              title="Tidak ada pasien pemantauan"
              description="Tidak ada pasien aktif yang sesuai dengan pencarian."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pasien</TableHead>

                  <TableHead>Risiko Terakhir</TableHead>

                  <TableHead>Jumlah Pemantauan</TableHead>

                  <TableHead>Diperbarui</TableHead>

                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {monitoringPatients.map((patient) => (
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
                        {patient.journey.monitoringEntryCount} catatan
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
                          to={patientRoutes.laborMonitoring(patient.id)}
                          className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                          Buka
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
