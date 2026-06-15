import { apiClient } from "./client";

import { normalizePaginatedResponse } from "@/lib/api-response";
import { mapAuditLogDtosToAuditLogs } from "@/features/audit-trail/mappers/audit-log.mapper";
import type { AuditLogDto } from "@/features/audit-trail/types/audit-log.dto";
import type {
  AuditLog,
  AuditLogListParams,
} from "@/features/audit-trail/types/audit-log.type";
import type { PaginatedResponse } from "@/types/api";

export async function getAuditLogs(
  params?: AuditLogListParams,
): Promise<PaginatedResponse<AuditLog>> {
  const endpoint = params?.patientId
    ? `/api/patients/${params.patientId}/audit-logs/`
    : "/api/admin/audit-logs/";

  const response = await apiClient.get(endpoint, {
    params: {
      search: params?.search || undefined,

      action: params?.action,

      model_name: params?.modelName,

      page: params?.page,

      page_size: params?.pageSize,
    },
  });

  const normalizedResponse = normalizePaginatedResponse<AuditLogDto>(
    response.data,
    params?.page,
    params?.pageSize,
  );

  return {
    data: mapAuditLogDtosToAuditLogs(normalizedResponse.data),

    pagination: normalizedResponse.pagination,
  };
}
