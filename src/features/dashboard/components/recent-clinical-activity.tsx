import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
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
import { RiskBadge } from "@/features/clinical-risk/components/risk-badge";
import { patientRoutes } from "@/features/patients/constants/patient-routes";
import { formatDateTime } from "@/lib/date";
import { cn } from "@/lib/utils";

import { dashboardActivityConfig } from "../constants/dashboard-activity-config";
import { useDashboardActivities } from "../hooks/use-dashboard-activities";
import type { DashboardActivity } from "../types/dashboard-activity.type";

type RecentClinicalActivityProps = {
  limit?: number;
  enabled?: boolean;
};

function getActivityRoute(activity: DashboardActivity) {
  switch (activity.type) {
    case "initial_screening":
      return patientRoutes.detail(activity.patient.id);

    case "labor_monitoring":
      return patientRoutes.laborMonitoring(activity.patient.id);

    case "clinical_action":
      return patientRoutes.clinicalActions(activity.patient.id);

    case "delivery_outcome":
      return patientRoutes.deliveryOutcome(activity.patient.id);

    case "newborn_outcome":
      return patientRoutes.newbornOutcome(activity.patient.id);

    default:
      return patientRoutes.detail(activity.patient.id);
  }
}

function RecentActivityItem({ activity }: { activity: DashboardActivity }) {
  const activityConfig = dashboardActivityConfig[activity.type];

  return (
    <li className="flex gap-4 border-b border-slate-200 py-5 first:pt-0 last:border-b-0 last:pb-0">
      <div
        aria-hidden="true"
        className={cn(
          "mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border",
          activityConfig.markerClassName,
        )}
      >
        <span className="h-2.5 w-2.5 rounded-full bg-current" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={activityConfig.badgeVariant}>
                {activityConfig.label}
              </Badge>

              {activity.risk && (
                <RiskBadge
                  category={activity.risk.category}
                  score={activity.risk.score}
                  showScore
                />
              )}
            </div>

            <h3 className="mt-3 font-semibold text-slate-900">
              {activity.title}
            </h3>

            <Link
              to={patientRoutes.detail(activity.patient.id)}
              className="mt-1 inline-block text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {activity.patient.fullName}
            </Link>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              {activity.description}
            </p>
          </div>

          <Link
            to={getActivityRoute(activity)}
            className="inline-flex h-9 shrink-0 items-center justify-center self-start rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Buka
          </Link>
        </div>

        <div className="mt-4 flex flex-col gap-1 border-t border-slate-100 pt-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <time dateTime={activity.occurredAt}>
            {formatDateTime(activity.occurredAt)}
          </time>

          {activity.recordedBy && (
            <p>
              Dicatat oleh{" "}
              <span className="font-medium text-slate-700">
                {activity.recordedBy.name}
              </span>
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

export function RecentClinicalActivity({
  limit = 8,
  enabled = true,
}: RecentClinicalActivityProps) {
  const activityQuery = useDashboardActivities(limit, enabled);

  if (!enabled) {
    return null;
  }

  if (activityQuery.isLoading) {
    return <TableSkeleton rows={5} columns={3} />;
  }

  if (activityQuery.isError) {
    return (
      <ErrorState
        title="Aktivitas terbaru gagal dimuat"
        description="Terjadi kesalahan saat mengambil aktivitas klinis terbaru."
        action={
          <Button
            type="button"
            variant="outline"
            onClick={() => activityQuery.refetch()}
          >
            Coba Lagi
          </Button>
        }
      />
    );
  }

  const activities = activityQuery.data ?? [];

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>Aktivitas Klinis Terbaru</CardTitle>

            <CardDescription>
              Aktivitas pelayanan pasien dari seluruh fitur klinis, diurutkan
              dari yang terbaru.
            </CardDescription>
          </div>

          <Link
            to={patientRoutes.list}
            className="inline-flex h-9 items-center justify-center self-start rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Lihat Pasien
          </Link>
        </div>
      </CardHeader>

      <CardContent>
        {activities.length === 0 ? (
          <EmptyState
            title="Belum ada aktivitas klinis"
            description="Aktivitas akan tampil setelah skrining, pemantauan, tindakan, atau luaran pasien dicatat."
          />
        ) : (
          <ol aria-label="Aktivitas klinis terbaru">
            {activities.map((activity) => (
              <RecentActivityItem
                key={`${activity.type}-${activity.id}`}
                activity={activity}
              />
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
