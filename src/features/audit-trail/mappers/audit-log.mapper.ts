import type { AuditLogDto } from "../types/audit-log.dto";
import type { AuditLog } from "../types/audit-log.type";

export function mapAuditLogDtoToAuditLog(dto: AuditLogDto): AuditLog {
  return {
    id: dto.id,

    action: dto.action,
    modelName: dto.model_name,

    objectId: dto.object_id ?? null,

    patient: dto.patient
      ? {
          id: dto.patient.id,
          fullName: dto.patient.full_name,
        }
      : null,

    actor: dto.user
      ? {
          id: dto.user.id,
          name: dto.user.name,
          role: dto.user.role ?? null,
        }
      : null,

    beforeData: dto.before_data ?? null,
    afterData: dto.after_data ?? null,

    ipAddress: dto.ip_address ?? null,

    source: dto.source ?? "system",

    createdAt: dto.created_at,

    isImmutable: true,
  };
}

export function mapAuditLogDtosToAuditLogs(dtos: AuditLogDto[]) {
  return dtos.map(mapAuditLogDtoToAuditLog);
}
