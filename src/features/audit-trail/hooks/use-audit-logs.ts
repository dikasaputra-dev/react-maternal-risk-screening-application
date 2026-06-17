import { useQuery } from "@tanstack/react-query";

import { getAuditLogs } from "@/api/audit-logs.api";
import { env } from "@/config/env";

import { getAuditLogsMock } from "../api/audit-log-mock-api";
import { auditLogQueryKeys } from "../constants/audit-log-query-keys";
import type { AuditLogListParams } from "../types/audit-log.type";

export function useAuditLogs(params?: AuditLogListParams) {
  const queryKey = params?.patientId
    ? auditLogQueryKeys.patient(params.patientId, params)
    : params?.actorId
      ? auditLogQueryKeys.actor(params.actorId, params)
    : auditLogQueryKeys.list(params);

  return useQuery({
    queryKey,

    queryFn: () => {
      if (env.mock.patients) {
        return getAuditLogsMock(params);
      }

      return getAuditLogs(params);
    },

    staleTime: 0,

    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });
}
