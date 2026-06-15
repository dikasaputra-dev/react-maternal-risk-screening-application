import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { patientRoutes } from "@/features/patients/constants/patient-routes";

import { PriorityPatientCard } from "./priority-patient-card";
import { usePriorityPatients } from "../hooks/use-priority-patients";

type HighRiskAttentionQueueProps = {
  limit?: number;
  enabled?: boolean;
};

export function HighRiskAttentionQueue({
  limit = 6,
  enabled = true,
}: HighRiskAttentionQueueProps) {
  const priorityQuery = usePriorityPatients(limit, enabled);

  if (!enabled) {
    return null;
  }

  if (priorityQuery.isLoading) {
    return <TableSkeleton rows={4} columns={2} />;
  }

  if (priorityQuery.isError) {
    return (
      <ErrorState
        title="Antrean perhatian gagal dimuat"
        description="Terjadi kesalahan saat mengambil daftar pasien yang membutuhkan perhatian."
        action={
          <Button
            type="button"
            variant="outline"
            onClick={() => priorityQuery.refetch()}
          >
            Coba Lagi
          </Button>
        }
      />
    );
  }

  const priorityPatients = priorityQuery.data ?? [];

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle>Antrean Perhatian Pasien</CardTitle>

            <CardDescription>
              Pasien aktif diurutkan berdasarkan risiko terbaru dan tahapan
              pelayanan yang perlu dilanjutkan.
            </CardDescription>
          </div>

          <Link
            to={{
              pathname: patientRoutes.list,
              search: "?journey_status=active",
            }}
            className="inline-flex h-9 items-center justify-center self-start rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Lihat Semua Pasien Aktif
          </Link>
        </div>
      </CardHeader>

      <CardContent>
        {priorityPatients.length === 0 ? (
          <EmptyState
            title="Tidak ada pasien dalam antrean"
            description="Saat ini tidak ada pasien aktif dengan indikator perhatian yang terdeteksi oleh sistem."
          />
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {priorityPatients.map((item) => (
              <PriorityPatientCard key={item.patient.id} item={item} />
            ))}
          </div>
        )}

        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">
            Antrean bukan sistem diagnosis
          </p>

          <p className="mt-1 text-xs leading-5 text-amber-800">
            Urutan ini digunakan untuk membantu navigasi dan prioritas tampilan.
            Penentuan kondisi, tindakan, serta urgensi pasien tetap menjadi
            tanggung jawab tenaga medis berdasarkan pemeriksaan langsung.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
