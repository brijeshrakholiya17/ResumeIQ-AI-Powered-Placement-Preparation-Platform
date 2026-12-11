import { apiClient } from "./client";

export const jobsApi = {
  /**
   * Fetch job recommendations for a resume.
   * @param {string} resumeId
   * @param {number} page - 1-indexed
   */
  getForResume: (resumeId, page = 1, role = null, country = "india", refresh = false, filterParams = {}) => {
    const params = {
      page,
      ...(role && role.trim() ? { role: role.trim() } : {}),
      ...(country && country.trim() ? { country: country.trim() } : {}),
      ...(refresh ? { refresh: "true" } : {}),
      ...(filterParams?.search && filterParams.search.trim() ? { search: filterParams.search.trim() } : {}),
      ...(filterParams?.workMode && filterParams.workMode !== "all" ? { workMode: filterParams.workMode } : {}),
      ...(filterParams?.employmentType && (Array.isArray(filterParams.employmentType) ? filterParams.employmentType.length : filterParams.employmentType)
        ? { employmentType: Array.isArray(filterParams.employmentType) ? filterParams.employmentType.join(",") : filterParams.employmentType }
        : {}),
      ...(filterParams?.experienceLevel && (Array.isArray(filterParams.experienceLevel) ? filterParams.experienceLevel.length : filterParams.experienceLevel)
        ? { experienceLevel: Array.isArray(filterParams.experienceLevel) ? filterParams.experienceLevel.join(",") : filterParams.experienceLevel }
        : {}),
      ...(filterParams?.minScore && Number(filterParams.minScore) > 0 ? { minScore: Number(filterParams.minScore) } : {}),
      ...(filterParams?.source && (Array.isArray(filterParams.source) ? filterParams.source.length : filterParams.source)
        ? { source: Array.isArray(filterParams.source) ? filterParams.source.join(",") : filterParams.source }
        : {}),
    };

    return apiClient.get(`/jobs/${resumeId}`, { params });
  },
};
