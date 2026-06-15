import { useQuery } from "@tanstack/react-query";

import { getPatients } from "@/api/patients.api";
import { env } from "@/config/env";

import { getPatientsMock } from "../api/patient-mock-api";
import { patientQueryKeys } from "../constants/patient-query-keys";

const GLOBAL_SEARCH_LIMIT = 8;

export function useGlobalPatientSearch(query: string) {
  const normalizedQuery = query.trim();

  return useQuery({
    queryKey: patientQueryKeys.globalSearch(normalizedQuery),

    queryFn: () => {
      const params = {
        search: normalizedQuery,
        page: 1,
        pageSize: GLOBAL_SEARCH_LIMIT,
      };

      if (env.mock.patients) {
        return getPatientsMock(params);
      }

      return getPatients(params);
    },

    enabled: normalizedQuery.length >= 2,

    staleTime: 30_000,
  });
}
