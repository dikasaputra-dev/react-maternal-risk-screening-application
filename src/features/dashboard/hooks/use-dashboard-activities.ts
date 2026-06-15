import { useQuery } from "@tanstack/react-query";

import { getDashboardActivities } from "@/api/dashboard.api";
import { env } from "@/config/env";

import { getDashboardActivitiesMock } from "../api/dashboard-activity-mock-api";
import { dashboardQueryKeys } from "../constants/dashboard-query-keys";

export function useDashboardActivities(limit = 8, enabled = true) {
  return useQuery({
    queryKey: dashboardQueryKeys.recentActivities(limit),

    queryFn: () => {
      if (env.mock.patients) {
        return getDashboardActivitiesMock(limit);
      }

      return getDashboardActivities(limit);
    },

    enabled,

    staleTime: 15_000,
  });
}
