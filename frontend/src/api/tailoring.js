import { apiClient } from "./client";

export const tailoringApi = {
  /**
   * POST /api/tailoring/:versionId — tailor a resume against a JD
   */
  tailor: (versionId, body) =>
    apiClient.post(`/tailoring/${versionId}`, body),

  /**
   * GET /api/tailoring/:id — get a single tailoring result
   */
  get: (id) => apiClient.get(`/tailoring/${id}`),

  /**
   * GET /api/tailoring/resume/:resumeId — list tailoring history
   */
  history: (resumeId) => apiClient.get(`/tailoring/resume/${resumeId}`),

  /**
   * DELETE /api/tailoring/:id — delete a tailoring record
   */
  remove: (id) => apiClient.delete(`/tailoring/${id}`),
};
