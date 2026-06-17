import { apiClient } from "./client";

import { normalizePaginatedResponse } from "@/lib/api-response";
import { mapAuditLogDtosToAuditLogs } from "@/features/audit-trail/mappers/audit-log.mapper";
import type { AuditLogDto } from "@/features/audit-trail/types/audit-log.dto";
import type {
  AuditLog,
  AuditLogListParams,
} from "@/features/audit-trail/types/audit-log.type";
import type { PaginatedResponse } from "@/types/api";

function sanitizeAuditLog(log: AuditLog): AuditLog {
  return {
    ...log,
    objectId: null,
    beforeData: null,
    afterData: null,
    ipAddress: null,
  };
}

export async function getAuditLogs(
  params?: AuditLogListParams,
): Promise<PaginatedResponse<AuditLog>> {
  const endpoint = params?.patientId
    ? `/api/patients/${params.patientId}/audit-logs/`
    : "/api/audit-logs/";

  const response = await apiClient.get(endpoint, {
    params: {
      search: params?.search || undefined,

      action: params?.action,

      model_name: params?.modelName,

      actor_id: params?.actorId,

      actor_role: params?.actorRole,

      include_technical_details: params?.includeTechnicalDetails
        ? "true"
        : "false",

      page: params?.page,

      page_size: params?.pageSize,
    },
  });

  const normalizedResponse = normalizePaginatedResponse<AuditLogDto>(
    response.data,
    params?.page,
    params?.pageSize,
  );

  const auditLogs = mapAuditLogDtosToAuditLogs(normalizedResponse.data);

  return {
    data: params?.includeTechnicalDetails
      ? auditLogs
      : auditLogs.map(sanitizeAuditLog),

    pagination: normalizedResponse.pagination,
  };
}
