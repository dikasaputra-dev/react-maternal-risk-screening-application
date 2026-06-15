import { Link } from "react-router-dom";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAuthSession } from "@/features/auth/utils/auth-storage";
import { hasPermission } from "@/features/auth/utils/permission";
import { DashboardStatsSection } from "@/features/dashboard/components/dashboard-stats-section";
import { HighRiskAttentionQueue } from "@/features/dashboard/components/high-risk-attention-queue";
import { RecentClinicalActivity } from "@/features/dashboard/components/recent-clinical-activity";
import { patientRoutes } from "@/features/patients/constants/patient-routes";

function NurseDashboardWelcome({ username }: { username: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Selamat Datang</CardTitle>

        <CardDescription>
          Akses data pasien dan lanjutkan pelayanan berdasarkan tahapan
          masing-masing pasien.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6">
          <p className="font-semibold text-blue-950">{username}</p>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-800">
            Gunakan antrean perhatian untuk menemukan pasien aktif dengan risiko
            terbaru atau tahapan pelayanan yang perlu dilanjutkan. Data yang
            sudah disimpan tidak dapat diubah oleh nurse.
          </p>

          <Link
            to={patientRoutes.list}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Buka Data Pasien
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const session = getAuthSession();

  const canViewAdminStats = hasPermission(session?.user, "view_admin_stats");

  const canViewPatients = hasPermission(session?.user, "view_patients");

  const username = session?.user.username ?? "Tenaga Medis";

  return (
    <div className="space-y-6">
      {canViewAdminStats ? (
        <DashboardStatsSection />
      ) : (
        <NurseDashboardWelcome username={username} />
      )}

      <HighRiskAttentionQueue limit={6} enabled={canViewPatients} />

      <RecentClinicalActivity limit={8} enabled={canViewPatients} />
    </div>
  );
}
