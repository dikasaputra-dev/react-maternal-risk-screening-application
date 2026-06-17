import { MinimalDashboardStats } from "@/features/dashboard/components/minimal-dashboard-stats";
import { PriorityPatientTable } from "@/features/dashboard/components/priority-patient-table";

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <MinimalDashboardStats />

      <PriorityPatientTable />
    </div>
  );
}
