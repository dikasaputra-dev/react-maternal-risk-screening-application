import { getDashboardActivitiesMock } from "@/features/dashboard/api/dashboard-activity-mock-api";
import type { DashboardActivity } from "@/features/dashboard/types/dashboard-activity.type";
import { readPatientsMockStorage } from "@/features/patients/api/patient-mock-storage";
import type { Patient } from "@/features/patients/types/patient.type";
import type { PaginatedResponse } from "@/types/api";

import type {
  AuditLog,
  AuditLogListParams,
  AuditModelName,
} from "../types/audit-log.type";

const STORAGE_KEY = "maternity_audit_logs_mock_v1";

function delay(milliseconds = 350) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

function readStorage(): AuditLog[] {
  const rawData = localStorage.getItem(STORAGE_KEY);

  if (!rawData) {
    return [];
  }

  try {
    const parsedData: unknown = JSON.parse(rawData);

    if (!Array.isArray(parsedData)) {
      return [];
    }

    return parsedData as AuditLog[];
  } catch {
    return [];
  }
}

function writeStorage(logs: AuditLog[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
}

function getActivityModelName(activity: DashboardActivity): AuditModelName {
  switch (activity.type) {
    case "initial_screening":
      return "InitialScreening";

    case "labor_monitoring":
      return "LaborMonitoring";

    case "clinical_action":
      return "ClinicalAction";

    case "delivery_outcome":
      return "DeliveryOutcome";

    case "newborn_outcome":
      return "NewbornOutcome";

    default:
      return "System";
  }
}

function createPatientAuditLogs(patients: Patient[]): AuditLog[] {
  return patients.map(
    (patient): AuditLog => ({
      id: `audit-patient-create-${patient.id}`,

      action: "CREATE",
      modelName: "Patient",

      objectId: patient.id,

      patient: {
        id: patient.id,
        fullName: patient.fullName,
      },

      actor: null,

      beforeData: null,

      afterData: {
        full_name: patient.fullName,

        date_of_birth: patient.dateOfBirth,

        religion: patient.religion,

        education: patient.education,

        occupation: patient.occupation,

        race: patient.race,
      },

      ipAddress: null,

      source: "patient_identity",

      createdAt: patient.createdAt,

      isImmutable: true,
    }),
  );
}

function createClinicalAuditLogs(activities: DashboardActivity[]): AuditLog[] {
  return activities.map(
    (activity): AuditLog => ({
      id: `audit-${activity.type}-${activity.id}`,

      action: "CREATE",

      modelName: getActivityModelName(activity),

      objectId: activity.id,

      patient: {
        id: activity.patient.id,
        fullName: activity.patient.fullName,
      },

      actor: activity.recordedBy
        ? {
            id: activity.recordedBy.id,

            name: activity.recordedBy.name,

            role: "nurse",
          }
        : null,

      beforeData: null,

      afterData: {
        title: activity.title,

        description: activity.description,

        risk: activity.risk,
      },

      ipAddress: null,

      source: "clinical_record",

      createdAt: activity.occurredAt,

      isImmutable: true,
    }),
  );
}

function createSystemSeedLogs(): AuditLog[] {
  return [
    {
      id: "audit-system-login-seed",

      action: "LOGIN",
      modelName: "User",

      objectId: "admin-1",

      patient: null,

      actor: {
        id: "admin-1",
        name: "Administrator",
        role: "admin",
      },

      beforeData: null,

      afterData: {
        result: "success",
      },

      ipAddress: "127.0.0.1",

      source: "authentication",

      createdAt: "2026-06-15T08:00:00.000Z",

      isImmutable: true,
    },
  ];
}

async function synchronizeAuditStorage() {
  const existingLogs = readStorage();

  const patients = readPatientsMockStorage();

  const activities = await getDashboardActivitiesMock(20);

  const generatedLogs = [
    ...createSystemSeedLogs(),

    ...createPatientAuditLogs(patients),

    ...createClinicalAuditLogs(activities),
  ];

  const mergedLogs = new Map<string, AuditLog>();

  existingLogs.forEach((log) => {
    mergedLogs.set(log.id, log);
  });

  generatedLogs.forEach((log) => {
    if (!mergedLogs.has(log.id)) {
      mergedLogs.set(log.id, log);
    }
  });

  const synchronizedLogs = Array.from(mergedLogs.values());

  writeStorage(synchronizedLogs);

  return synchronizedLogs;
}

function matchesSearch(log: AuditLog, search: string) {
  if (!search) {
    return true;
  }

  const searchableValues = [
    log.id,
    log.objectId ?? "",
    log.modelName,
    log.action,
    log.patient?.fullName ?? "",
    log.patient?.id ?? "",
    log.actor?.name ?? "",
    log.actor?.role ?? "",
    log.ipAddress ?? "",
  ];

  return searchableValues.some((value) => value.toLowerCase().includes(search));
}

function matchesFilters(log: AuditLog, params?: AuditLogListParams) {
  if (params?.patientId && log.patient?.id !== params.patientId) {
    return false;
  }

  if (params?.actorId && log.actor?.id !== params.actorId) {
    return false;
  }

  if (params?.actorRole && log.actor?.role !== params.actorRole) {
    return false;
  }

  if (params?.action && log.action !== params.action) {
    return false;
  }

  if (params?.modelName && log.modelName !== params.modelName) {
    return false;
  }

  return true;
}

function sanitizeAuditLog(log: AuditLog): AuditLog {
  return {
    ...log,
    objectId: null,
    beforeData: null,
    afterData: null,
    ipAddress: null,
  };
}

export async function getAuditLogsMock(
  params?: AuditLogListParams,
): Promise<PaginatedResponse<AuditLog>> {
  await delay();

  const logs = await synchronizeAuditStorage();

  const search = params?.search?.trim().toLowerCase() ?? "";

  const page = params?.page ?? 1;

  const pageSize = params?.pageSize ?? 10;

  const filteredLogs = logs
    .filter((log) => matchesSearch(log, search) && matchesFilters(log, params))
    .sort(
      (firstLog, secondLog) =>
        new Date(secondLog.createdAt).getTime() -
        new Date(firstLog.createdAt).getTime(),
    );

  const count = filteredLogs.length;

  const totalPages = Math.max(1, Math.ceil(count / pageSize));

  const currentPage = Math.min(Math.max(page, 1), totalPages);

  const startIndex = (currentPage - 1) * pageSize;

  const pageData = filteredLogs.slice(startIndex, startIndex + pageSize);

  return {
    data: params?.includeTechnicalDetails
      ? pageData
      : pageData.map(sanitizeAuditLog),

    pagination: {
      count,
      currentPage,
      totalPages,
      pageSize,
    },
  };
}

export function resetAuditLogMockStorage() {
  localStorage.removeItem(STORAGE_KEY);
}
