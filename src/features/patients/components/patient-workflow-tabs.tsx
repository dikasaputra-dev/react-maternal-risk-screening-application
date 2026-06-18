import { NavLink } from "react-router-dom";

import { cn } from "@/lib/utils";

import { patientRoutes } from "../constants/patient-routes";
import type { PatientWorkflowStatus } from "../types/patient-workflow.type";

type PatientWorkflowTabsProps = {
  patientId: string;
  workflow: PatientWorkflowStatus;
};

type WorkflowTab = {
  label: string;
  route: string;

  enabled: boolean;

  end?: boolean;
  disabledReason?: string;
};

export function PatientWorkflowTabs({
  patientId,
  workflow,
}: PatientWorkflowTabsProps) {
  const hasMonitoring = workflow.monitoringEntryCount > 0;

  const tabs: WorkflowTab[] = [
    {
      label: "Ringkasan",

      route: patientRoutes.detail(patientId),

      enabled: true,
      end: true,
    },

    workflow.hasInitialScreening
      ? {
          label: "Pemantauan",

          route: patientRoutes.laborMonitoring(patientId),

          enabled: true,
        }
      : {
          label: "Skrining Awal",

          route: patientRoutes.initialScreening(patientId),

          enabled: true,
        },

    {
      label: "Tindakan",

      route: patientRoutes.clinicalActions(patientId),

      enabled: workflow.hasInitialScreening,

      disabledReason: "Selesaikan skrining awal terlebih dahulu.",
    },

    {
      label: "Luaran Persalinan",

      route: patientRoutes.deliveryOutcome(patientId),

      enabled: hasMonitoring,

      disabledReason: "Tambahkan minimal satu pemantauan terlebih dahulu.",
    },

    {
      label: "Luaran Bayi",

      route: patientRoutes.newbornOutcome(patientId),

      enabled: workflow.hasDeliveryOutcome,

      disabledReason: "Catat luaran persalinan terlebih dahulu.",
    },
  ];

  return (
    <nav
      aria-label="Tahapan pelayanan pasien"
      className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-sm"
    >
      <div className="flex min-w-max gap-1">
        {tabs.map((tab) => {
          if (!tab.enabled) {
            return (
              <span
                key={tab.label}
                aria-disabled="true"
                title={tab.disabledReason}
                className="inline-flex h-10 cursor-not-allowed items-center justify-center rounded-xl px-4 text-sm font-medium text-slate-400"
              >
                {tab.label}
              </span>
            );
          }

          return (
            <NavLink
              key={tab.label}
              to={tab.route}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  "inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium transition",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
                )
              }
            >
              {tab.label}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
