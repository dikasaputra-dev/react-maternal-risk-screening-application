import type { DashboardActivityDto } from "../types/dashboard-activity.dto";
import type { DashboardActivity } from "../types/dashboard-activity.type";

export function mapDashboardActivityDtoToDashboardActivity(
  dto: DashboardActivityDto,
): DashboardActivity {
  return {
    id: dto.id,

    type: dto.type,

    patient: {
      id: dto.patient.id,
      fullName: dto.patient.full_name,
    },

    occurredAt: dto.occurred_at,

    title: dto.title,

    description: dto.description,

    recordedBy: dto.recorded_by
      ? {
          id: dto.recorded_by.id,

          name: dto.recorded_by.name,
        }
      : null,

    risk: dto.risk
      ? {
          score: dto.risk.score,

          category: dto.risk.category,
        }
      : null,
  };
}

export function mapDashboardActivityDtosToDashboardActivities(
  dtos: DashboardActivityDto[],
) {
  return dtos.map(mapDashboardActivityDtoToDashboardActivity);
}
