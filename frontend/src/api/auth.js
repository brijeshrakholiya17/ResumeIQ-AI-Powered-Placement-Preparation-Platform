import { apiClient } from "./client";

export const updateProfile = async (data) => {
  const response = await apiClient.put("/auth/profile", data);
  return response?.data?.user || response?.user || response;
};

export const changePassword = async (data) => {
  const response = await apiClient.put("/auth/password", data);
  return response?.data || response;
};

export const authApi = {
  register: (payload) => apiClient.post("/auth/register", payload),
  login: (payload) => apiClient.post("/auth/login", payload),
  logout: () => apiClient.post("/auth/logout"),
  me: () => apiClient.get("/auth/me"),
  updateProfile: (payload) => apiClient.put("/auth/profile", payload),
  changePassword: (payload) => apiClient.put("/auth/password", payload),
};

export default authApi;

