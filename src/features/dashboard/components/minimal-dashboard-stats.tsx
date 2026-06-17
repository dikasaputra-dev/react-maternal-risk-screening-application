import type { ReactNode } from "react";

import { usePatients } from "@/features/patients/hooks/use-patients";

type StatItemProps = {
  label: string;
  value: number | null;
  description: string;
  icon: ReactNode;
};

function StatItem({ label, value, description, icon }: StatItemProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>

          <p className="mt-2 text-3xl font-semibold tracking-normal text-slate-950">
            {value ?? "-"}
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF8F7] text-[#23736C]">
          {icon}
        </div>
      </div>
    </article>
  );
}

function getQueryCount(query: ReturnType<typeof usePatients>) {
  if (query.isLoading || query.isError) {
    return null;
  }

  return query.data?.pagination.count ?? 0;
}

export function MinimalDashboardStats() {
  const totalPatientsQuery = usePatients({
    page: 1,
    pageSize: 1,
  });

  const activePatientsQuery = usePatients({
    page: 1,
    pageSize: 1,
    journeyStatus: "active",
  });

  const highRiskPatientsQuery = usePatients({
    page: 1,
    pageSize: 1,
    riskCategory: "high_risk",
  });

  const completedPatientsQuery = usePatients({
    page: 1,
    pageSize: 1,
    journeyStatus: "completed",
  });

  return (
    <section
      aria-label="Statistik pasien"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <StatItem
        label="Total Pasien"
        value={getQueryCount(totalPatientsQuery)}
        description="Seluruh pasien yang terdaftar."
        icon={
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
          >
            <circle cx="9" cy="8" r="4" />

            <path d="M3 21v-2a6 6 0 0 1 6-6h1" />
            <path d="M16 11v6" />
            <path d="M13 14h6" />
          </svg>
        }
      />

      <StatItem
        label="Pasien Aktif"
        value={getQueryCount(activePatientsQuery)}
        description="Pelayanan masih berlangsung."
        icon={
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
          >
            <path d="M3 12h4l2-5 4 10 2-5h6" />
          </svg>
        }
      />

      <StatItem
        label="Risiko Tinggi"
        value={getQueryCount(highRiskPatientsQuery)}
        description="Berdasarkan risiko terbaru."
        icon={
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
          >
            <path d="M12 3 2 21h20L12 3Z" />
            <path d="M12 9v5" />
            <path d="M12 18h.01" />
          </svg>
        }
      />

      <StatItem
        label="Pelayanan Selesai"
        value={getQueryCount(completedPatientsQuery)}
        description="Luaran pasien telah lengkap."
        icon={
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
          >
            <circle cx="12" cy="12" r="9" />

            <path d="m8 12 3 3 5-6" />
          </svg>
        }
      />
    </section>
  );
}
