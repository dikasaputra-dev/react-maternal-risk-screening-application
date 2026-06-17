import type { AuditLogListParams } from "../types/audit-log.type";

export const auditLogQueryKeys = {
  all: ["audit-logs"] as const,

  lists() {
    return [...auditLogQueryKeys.all, "list"] as const;
  },

  list(params?: AuditLogListParams) {
    return [...auditLogQueryKeys.lists(), params ?? {}] as const;
  },

  patient(patientId: string, params?: AuditLogListParams) {
    return [
      ...auditLogQueryKeys.all,
      "patient",
      patientId,
      params ?? {},
    ] as const;
  },

  actor(actorId: string, params?: AuditLogListParams) {
    return [...auditLogQueryKeys.all, "actor", actorId, params ?? {}] as const;
  },
};
