import client from "./client";

export const dashboardAPI = {
  summary: () => client.get("/dashboard"),
  statistics: () => client.get("/dashboard/statistics"),
  recentActivity: () => client.get("/dashboard/recent_activity"),
};
