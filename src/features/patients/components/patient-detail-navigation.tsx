import { NavLink } from "react-router-dom";

import { cn } from "@/lib/utils";

import type { PatientWorkflowStatus } from "../types/patient-workflow.type";
import { getPatientWorkflowNavigation } from "../utils/patient-workflow";

type PatientDetailNavigationProps = {
  patientId: string;
  workflow: PatientWorkflowStatus;
};

export function PatientDetailNavigation({
  patientId,
  workflow,
}: PatientDetailNavigationProps) {
  const navigationItems = getPatientWorkflowNavigation(patientId, workflow);

  return (
    <nav
      aria-label="Menu pelayanan pasien"
      className="overflow-x-auto rounded-xl border border-slate-200 bg-white"
    >
      <div className="flex min-w-max">
        {navigationItems.map((item) => (
          <NavLink
            key={item.key}
            to={item.href}
            className={({ isActive }) =>
              cn(
                "flex min-w-48 items-center justify-center border-b-2 px-4 py-4 text-sm font-medium transition",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#23736C]",
                isActive
                  ? "border-[#23736C] bg-[#EFF8F7] text-[#23736C]"
                  : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900",
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
