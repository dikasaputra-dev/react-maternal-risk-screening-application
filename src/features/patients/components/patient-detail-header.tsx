import { Link } from "react-router-dom";

import type { PatientWorkflowStatus } from "@/features/patients/types/patient-workflow.type";
import { calculateAgeFromDateOfBirth } from "@/lib/date";

import { patientRoutes } from "../constants/patient-routes";
import type { Patient } from "../types/patient.type";

type PatientDetailHeaderProps = {
  patient: Patient;
  workflow: PatientWorkflowStatus;
};

type PatientServiceStatus = {
  label: string;
  className: string;
};

function getPatientServiceStatus(
  workflow: PatientWorkflowStatus,
): PatientServiceStatus {
  if (workflow.hasNewbornOutcome) {
    return {
      label: "Pelayanan Selesai",

      className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    };
  }

  if (workflow.hasInitialScreening) {
    return {
      label: "Pelayanan Aktif",

      className: "border-blue-200 bg-blue-50 text-blue-800",
    };
  }

  return {
    label: "Belum Skrining",

    className: "border-amber-200 bg-amber-50 text-amber-800",
  };
}

export function PatientDetailHeader({
  patient,
  workflow,
}: PatientDetailHeaderProps) {
  const patientAge = calculateAgeFromDateOfBirth(patient.dateOfBirth);

  const serviceStatus = getPatientServiceStatus(workflow);

  return (
    <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <Link
        to={patientRoutes.list}
        className="inline-flex items-center text-sm font-medium text-blue-600 transition hover:text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        ← Kembali ke Pasien
      </Link>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-xl font-bold text-slate-950 sm:text-2xl">
              {patient.fullName}
            </h2>

            <span
              className={[
                "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
                serviceStatus.className,
              ].join(" ")}
            >
              {serviceStatus.label}
            </span>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            {patientAge} tahun
            {" · "}
            Tanggal lahir{" "}
            {new Intl.DateTimeFormat("id-ID", {
              dateStyle: "long",
            }).format(new Date(patient.dateOfBirth))}
          </p>
        </div>

        <details className="relative self-start">
          <summary className="inline-flex h-10 cursor-pointer list-none items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 [&::-webkit-details-marker]:hidden">
            Lainnya
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>

          <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
            <Link
              to={patientRoutes.report(patient.id)}
              className="flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              Laporan Klinis
            </Link>

            <Link
              to={patientRoutes.history(patient.id)}
              className="flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              Riwayat Record
            </Link>
          </div>
        </details>
      </div>
    </header>
  );
}
