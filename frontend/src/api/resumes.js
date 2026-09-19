import { apiClient } from "./client";

export const resumesApi = {
  list: () => apiClient.get("/resumes"),

  get: async (id) => {
    const [resumeRes, versionsRes] = await Promise.all([
      apiClient.get(`/resumes/${id}`),
      apiClient.get(`/resumes/${id}/versions`).catch(() => ({ versions: [] }))
    ]);

    return {
      resume: resumeRes.resume,
      versions: versionsRes.versions || []
    };
  },

  getVersion: (_id, versionId) =>
    apiClient.get(`/resumes/versions/${versionId}`),

  upload: (file, title) => {
    const fd = new FormData();
    fd.append("resume", file);
    if (title) fd.append("title", title);

    return apiClient
      .post("/resumes/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });
  },

  remove: (id) => apiClient.delete(`/resumes/${id}`),

  analyze: async (id, { versionId, targetRole } = {}) => {
    let targetVersionId = versionId;
    if (!targetVersionId) {
      const resumeData = await apiClient.get(`/resumes/${id}`);
      targetVersionId = resumeData.resume?.currentVersionId?._id || resumeData.resume?.currentVersionId;
    }

    return apiClient.post(`/analysis/${targetVersionId}`, { targetRole });
  },

  analyses: (id) => apiClient.get(`/analysis/resume/${id}`),

  analysisForVersion: (_id, versionId) =>
    apiClient.get(`/analysis/version/${versionId}`),

  rewrite: (id, body = {}) =>
    apiClient.post(`/resumes/${id}/apply-rewrites`, body),

  diff: (id, from, to) =>
    apiClient.get(`/resumes/${id}/diff`, { params: { from, to } }),
};
