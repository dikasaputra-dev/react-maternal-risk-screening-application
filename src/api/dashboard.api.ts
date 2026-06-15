import { apiClient } from "./client";

import { mapDashboardActivityDtosToDashboardActivities } from "@/features/dashboard/mappers/dashboard-activity.mapper";
import { mapDashboardStatsDtoToDashboardStats } from "@/features/dashboard/mappers/dashboard-stats.mapper";
import { mapPriorityPatientDtosToPriorityPatients } from "@/features/dashboard/mappers/priority-patient.mapper";
import type { DashboardActivityDto } from "@/features/dashboard/types/dashboard-activity.dto";
import type { DashboardActivity } from "@/features/dashboard/types/dashboard-activity.type";
import type { DashboardStatsDto } from "@/features/dashboard/types/dashboard-stats.dto";
import type { DashboardStats } from "@/features/dashboard/types/dashboard-stats.type";
import type { PriorityPatientDto } from "@/features/dashboard/types/priority-patient.dto";
import type { PriorityPatient } from "@/features/dashboard/types/priority-patient.type";
import { unwrapApiData, unwrapApiList } from "@/lib/api-response";

export async function getDashboardStats(): Promise<DashboardStats> {
  const response = await apiClient.get("/api/admin/stats/");

  const dto = unwrapApiData<DashboardStatsDto>(response.data);

  return mapDashboardStatsDtoToDashboardStats(dto);
}

export async function getDashboardActivities(
  limit = 8,
): Promise<DashboardActivity[]> {
  const response = await apiClient.get("/api/dashboard/recent-activities/", {
    params: {
      limit,
    },
  });

  const dtos = unwrapApiList<DashboardActivityDto>(response.data);

  return mapDashboardActivityDtosToDashboardActivities(dtos);
}

export async function getPriorityPatients(
  limit = 6,
): Promise<PriorityPatient[]> {
  const response = await apiClient.get("/api/dashboard/priority-patients/", {
    params: {
      limit,
    },
  });

  const dtos = unwrapApiList<PriorityPatientDto>(response.data);

  return mapPriorityPatientDtosToPriorityPatients(dtos);
}
