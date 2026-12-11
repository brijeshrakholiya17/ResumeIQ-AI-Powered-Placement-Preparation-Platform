import { useQuery } from "@tanstack/react-query";
import { jobsApi } from "@/api/jobs";

export const jobsKeys = {
  all: ["jobs"],
  forResume: (resumeId, page, role, country, search = "", filters = {}) => [
    ...jobsKeys.all,
    resumeId,
    page,
    role || "default",
    country || "india",
    search ? search.trim().toLowerCase() : "",
    JSON.stringify(filters || {}),
  ],
};

/**
 * Fetch job recommendations for a resume.
 * Results are cached for 5 minutes (matching backend TTL).
 */
export function useJobs(
  resumeId,
  page = 1,
  role = null,
  country = "india",
  search = "",
  filters = {}
) {
  return useQuery({
    queryKey: jobsKeys.forResume(resumeId, page, role, country, search, filters),
    queryFn: () =>
      jobsApi.getForResume(resumeId, page, role, country, false, {
        search,
        ...filters,
      }),
    enabled: !!resumeId,
    staleTime: 5 * 60 * 1000,
    // Don't retry on 4xx — invalid key / rate limit won't succeed on retry
    retry: (failureCount, error) => {
      if (error?.status >= 400 && error?.status < 500) return false;
      return failureCount < 1;
    },
  });
}
