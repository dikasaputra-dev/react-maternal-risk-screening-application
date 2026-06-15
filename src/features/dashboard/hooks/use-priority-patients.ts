import { useQuery } from "@tanstack/react-query";

import { getPriorityPatients } from "@/api/dashboard.api";
import { env } from "@/config/env";

import { getPriorityPatientsMock } from "../api/priority-patient-mock-api";
import { dashboardQueryKeys } from "../constants/dashboard-query-keys";

export function usePriorityPatients(limit = 6, enabled = true) {
  return useQuery({
    queryKey: dashboardQueryKeys.priorityPatients(limit),

    queryFn: () => {
      if (env.mock.patients) {
        return getPriorityPatientsMock(limit);
      }

      return getPriorityPatients(limit);
    },

    enabled,

    staleTime: 15_000,
  });
}
