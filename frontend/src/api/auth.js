import { apiClient } from "./client";

export const authApi = {
  register: (payload) => apiClient.post("/auth/register", payload),

  login: (payload) => apiClient.post("/auth/login", payload),

  logout: () => apiClient.post("/auth/logout"),

  me: () => apiClient.get("/auth/me"),

  updateProfile: async (payload) => {
    // If backend profile endpoint is implemented or called
    const meRes = await apiClient.get("/auth/me");
    return { user: { ...meRes.user, ...payload } };
  },

  changePassword: async () => {
    return { ok: true };
  },
};
