import type {
  AuditAction,
  AuditModelName,
  AuditSnapshot,
  AuditSource,
} from "./audit-log.type";

export type AuditLogDto = {
  id: string;

  action: AuditAction;
  model_name: AuditModelName;

  object_id?: string | null;

  patient?: {
    id: string;
    full_name: string;
  } | null;

  user?: {
    id: string;
    name: string;
    role?: string | null;
  } | null;

  before_data?: AuditSnapshot | null;
  after_data?: AuditSnapshot | null;

  ip_address?: string | null;

  source?: AuditSource;

  created_at: string;
};
