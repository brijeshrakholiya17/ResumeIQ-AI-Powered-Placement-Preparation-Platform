import { apiClient } from "./client";

export const jobsApi = {
  /**
   * Fetch job recommendations for a resume.
   * @param {string} resumeId
   * @param {number} page - 1-indexed
   */
  getForResume: (resumeId, page = 1, role = null, country = "india", refresh = false) =>
    apiClient.get(`/jobs/${resumeId}`, {
      params: {
        page,
        ...(role && role.trim() ? { role: role.trim() } : {}),
        ...(country && country.trim() ? { country: country.trim() } : {}),
        ...(refresh ? { refresh: "true" } : {}),
      },
    }),
};
