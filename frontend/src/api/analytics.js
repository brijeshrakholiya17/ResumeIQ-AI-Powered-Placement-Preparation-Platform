import { apiClient } from "./client";

export const analyticsApi = {
  insights: () => apiClient.get("/insights"),

  versions: () => apiClient.get("/versions"),

  history: () => apiClient.get("/history"),
};
