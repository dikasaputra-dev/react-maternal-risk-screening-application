import type {
  AuditAction,
  AuditActionFilter,
  AuditModelFilter,
  AuditModelName,
  AuditSource,
} from "../types/audit-log.type";

export type AuditBadgeVariant = "default" | "info" | "success" | "warning";

export type AuditActionConfig = {
  label: string;
  description: string;
  badgeVariant: AuditBadgeVariant;
};

export const auditActionConfig: Record<AuditAction, AuditActionConfig> = {
  CREATE: {
    label: "Create",
    description: "Record baru ditambahkan ke dalam sistem.",
    badgeVariant: "success",
  },

  UPDATE: {
    label: "Update",
    description: "Record yang sudah tersedia mengalami perubahan.",
    badgeVariant: "warning",
  },

  DELETE: {
    label: "Delete",
    description: "Record dihapus atau dinonaktifkan dari sistem.",
    badgeVariant: "warning",
  },

  LOGIN: {
    label: "Login",
    description: "User berhasil melakukan autentikasi.",
    badgeVariant: "info",
  },

  LOGOUT: {
    label: "Logout",
    description: "User keluar dari sesi aplikasi.",
    badgeVariant: "default",
  },

  LOGIN_FAILED: {
    label: "Login Gagal",
    description: "Percobaan autentikasi tidak berhasil.",
    badgeVariant: "warning",
  },
};

export const auditModelLabelMap: Record<AuditModelName, string> = {
  Patient: "Identitas Pasien",
  InitialScreening: "Skrining Awal",
  LaborMonitoring: "Pemantauan Persalinan",
  ClinicalAction: "Tindakan Klinis",
  DeliveryOutcome: "Luaran Persalinan",
  NewbornOutcome: "Luaran Kelahiran Bayi",
  User: "User",
  System: "Sistem",
};

export const auditSourceLabelMap: Record<AuditSource, string> = {
  patient_identity: "Identitas Pasien",
  clinical_record: "Record Klinis",
  authentication: "Autentikasi",
  system: "Sistem",
};

export const auditActionFilterOptions: {
  label: string;
  value: AuditActionFilter;
}[] = [
  {
    label: "Semua Action",
    value: "all",
  },
  {
    label: "Create",
    value: "CREATE",
  },
  {
    label: "Update",
    value: "UPDATE",
  },
  {
    label: "Delete",
    value: "DELETE",
  },
  {
    label: "Login",
    value: "LOGIN",
  },
  {
    label: "Logout",
    value: "LOGOUT",
  },
  {
    label: "Login Gagal",
    value: "LOGIN_FAILED",
  },
];

export const auditModelFilterOptions: {
  label: string;
  value: AuditModelFilter;
}[] = [
  {
    label: "Semua Jenis Record",
    value: "all",
  },
  {
    label: "Identitas Pasien",
    value: "Patient",
  },
  {
    label: "Skrining Awal",
    value: "InitialScreening",
  },
  {
    label: "Pemantauan Persalinan",
    value: "LaborMonitoring",
  },
  {
    label: "Tindakan Klinis",
    value: "ClinicalAction",
  },
  {
    label: "Luaran Persalinan",
    value: "DeliveryOutcome",
  },
  {
    label: "Luaran Kelahiran Bayi",
    value: "NewbornOutcome",
  },
  {
    label: "User",
    value: "User",
  },
  {
    label: "Sistem",
    value: "System",
  },
];

export const auditPageSizeOptions = [
  {
    label: "10 data",
    value: "10",
  },
  {
    label: "20 data",
    value: "20",
  },
  {
    label: "50 data",
    value: "50",
  },
];
