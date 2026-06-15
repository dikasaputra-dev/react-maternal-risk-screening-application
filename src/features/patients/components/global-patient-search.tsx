import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { getAuthSession } from "@/features/auth/utils/auth-storage";
import { hasPermission } from "@/features/auth/utils/permission";
import { RiskBadge } from "@/features/clinical-risk/components/risk-badge";
import { patientJourneyStatusConfig } from "@/features/patient-journey/constants/patient-journey-config";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";

import { patientRoutes } from "../constants/patient-routes";
import { useGlobalPatientSearch } from "../hooks/use-global-patient-search";
import type { PatientListItem } from "../types/patient-list.type";

function getPatientPrimaryRoute(patient: PatientListItem) {
  if (patient.journey.status === "completed") {
    return patientRoutes.detail(patient.id);
  }

  if (patient.journey.hasInitialScreening) {
    return patientRoutes.laborMonitoring(patient.id);
  }

  return patientRoutes.initialScreening(patient.id);
}

function getPrimaryActionLabel(patient: PatientListItem) {
  if (patient.journey.status === "completed") {
    return "Lihat Ringkasan";
  }

  if (patient.journey.hasInitialScreening) {
    return "Lanjutkan";
  }

  return "Mulai Skrining";
}

function PatientSearchResult({
  patient,
  onNavigate,
}: {
  patient: PatientListItem;
  onNavigate: () => void;
}) {
  const journeyStatusConfig =
    patientJourneyStatusConfig[patient.journey.status];

  return (
    <li
      role="option"
      aria-label={patient.fullName}
      className="border-b border-slate-100 p-4 last:border-b-0"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-semibold text-slate-900">
              {patient.fullName}
            </p>

            <Badge variant={journeyStatusConfig.badgeVariant}>
              {journeyStatusConfig.label}
            </Badge>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <RiskBadge
              category={patient.latestRisk?.category}
              score={patient.latestRisk?.score}
              showScore
            />

            <div className="min-w-36 flex-1">
              <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                <span>Progress dokumentasi</span>

                <span className="font-semibold text-slate-700">
                  {patient.journey.completionPercentage}%
                </span>
              </div>

              <div
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-label={`Progress dokumentasi ${patient.fullName}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={patient.journey.completionPercentage}
              >
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{
                    width: `${patient.journey.completionPercentage}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-500">
            {patient.journey.monitoringEntryCount} pemantauan
            {" · "}
            {patient.journey.clinicalActionCount} tindakan
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <Link
            to={patientRoutes.detail(patient.id)}
            className="inline-flex h-9 items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            onClick={onNavigate}
          >
            Ringkasan
          </Link>

          <Link
            to={getPatientPrimaryRoute(patient)}
            className="inline-flex h-9 items-center justify-center rounded-xl bg-blue-600 px-3 text-sm font-medium text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            onClick={onNavigate}
          >
            {getPrimaryActionLabel(patient)}
          </Link>
        </div>
      </div>
    </li>
  );
}

export function GlobalPatientSearch() {
  const session = getAuthSession();

  const canViewPatients = hasPermission(session?.user, "view_patients");

  const containerRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState("");

  const [isOpen, setIsOpen] = useState(false);

  const normalizedQuery = query.trim();

  const debouncedQuery = useDebouncedValue(normalizedQuery, 300);

  const patientSearchQuery = useGlobalPatientSearch(debouncedQuery);

  const isWaitingForDebounce = normalizedQuery !== debouncedQuery;

  const shouldShowPanel = isOpen && normalizedQuery.length >= 2;

  const patients = patientSearchQuery.data?.data ?? [];

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;

      if (containerRef.current && !containerRef.current.contains(target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  if (!canViewPatients) {
    return null;
  }

  const closeAndResetSearch = () => {
    setIsOpen(false);
    setQuery("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setIsOpen(false);
    }

    if (event.key === "ArrowDown" && normalizedQuery.length >= 2) {
      setIsOpen(true);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
        >
          <circle cx="11" cy="11" r="7" />

          <path d="m20 20-3.5-3.5" />
        </svg>

        <input
          type="search"
          role="combobox"
          aria-label="Cari pasien secara global"
          aria-autocomplete="list"
          aria-expanded={shouldShowPanel}
          aria-controls="global-patient-search-results"
          autoComplete="off"
          placeholder="Cari pasien dari halaman mana pun..."
          value={query}
          className={cn(
            "h-11 w-full rounded-2xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none transition",
            "placeholder:text-slate-400",
            "focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20",
          )}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          onChange={(event) => {
            setQuery(event.target.value);

            setIsOpen(true);
          }}
        />
      </div>

      {shouldShowPanel && (
        <div
          id="global-patient-search-results"
          className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        >
          <div className="border-b border-slate-200 px-4 py-3">
            <p className="text-sm font-semibold text-slate-900">
              Hasil Pencarian Pasien
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Gunakan minimal dua karakter untuk mencari pasien.
            </p>
          </div>

          {isWaitingForDebounce ||
          patientSearchQuery.isLoading ||
          patientSearchQuery.isFetching ? (
            <div role="status" aria-live="polite" className="p-6 text-center">
              <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />

              <p className="mt-3 text-sm text-slate-500">Mencari pasien...</p>
            </div>
          ) : patientSearchQuery.isError ? (
            <div role="alert" className="p-6 text-center">
              <p className="font-medium text-red-700">Pencarian gagal</p>

              <p className="mt-1 text-sm text-slate-500">
                Terjadi kesalahan saat mengambil data pasien.
              </p>
            </div>
          ) : patients.length === 0 ? (
            <div className="p-6 text-center">
              <p className="font-medium text-slate-800">
                Pasien tidak ditemukan
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Coba gunakan nama atau kata kunci yang berbeda.
              </p>
            </div>
          ) : (
            <ul role="listbox" className="max-h-[28rem] overflow-y-auto">
              {patients.map((patient) => (
                <PatientSearchResult
                  key={patient.id}
                  patient={patient}
                  onNavigate={closeAndResetSearch}
                />
              ))}
            </ul>
          )}

          <div className="border-t border-slate-200 bg-slate-50 px-4 py-3">
            <Link
              to={{
                pathname: patientRoutes.list,
                search: normalizedQuery
                  ? `?search=${encodeURIComponent(normalizedQuery)}`
                  : "",
              }}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              onClick={closeAndResetSearch}
            >
              Lihat semua hasil di halaman pasien
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
