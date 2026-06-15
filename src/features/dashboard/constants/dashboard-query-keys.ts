export const dashboardQueryKeys = {
  all: ["dashboard"] as const,

  stats() {
    return [...dashboardQueryKeys.all, "stats"] as const;
  },

  recentActivities(limit: number) {
    return [
      ...dashboardQueryKeys.all,
      "recent-activities",
      {
        limit,
      },
    ] as const;
  },

  priorityPatients(limit: number) {
    return [
      ...dashboardQueryKeys.all,
      "priority-patients",
      {
        limit,
      },
    ] as const;
  },
};
