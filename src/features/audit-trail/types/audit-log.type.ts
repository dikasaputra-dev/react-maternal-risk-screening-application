export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "LOGIN"
  | "LOGOUT"
  | "LOGIN_FAILED";

export type AuditModelName =
  | "Patient"
  | "InitialScreening"
  | "LaborMonitoring"
  | "ClinicalAction"
  | "DeliveryOutcome"
  | "NewbornOutcome"
  | "User"
  | "System";

export type AuditSource =
  | "patient_identity"
  | "clinical_record"
  | "authentication"
  | "system";

export type AuditLogActor = {
  id: string;
  name: string;
  role: string | null;
};

export type AuditLogPatient = {
  id: string;
  fullName: string;
};

export type AuditSnapshot = Record<string, unknown>;

export type AuditLog = {
  id: string;

  action: AuditAction;
  modelName: AuditModelName;

  objectId: string | null;

  patient: AuditLogPatient | null;
  actor: AuditLogActor | null;

  beforeData: AuditSnapshot | null;
  afterData: AuditSnapshot | null;

  ipAddress: string | null;

  source: AuditSource;

  createdAt: string;

  isImmutable: true;
};

export type AuditActionFilter = "all" | AuditAction;

export type AuditModelFilter = "all" | AuditModelName;

export type AuditLogFilterValues = {
  search: string;
  action: AuditActionFilter;
  modelName: AuditModelFilter;
  pageSize: number;
};

export type AuditLogListParams = {
  search?: string;
  action?: AuditAction;
  modelName?: AuditModelName;

  patientId?: string;
  actorId?: string;
  actorRole?: string;
  includeTechnicalDetails?: boolean;

  page?: number;
  pageSize?: number;
};
