import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { tailoringApi } from "@/api/tailoring";
import { dashboardKey } from "@/hooks/useDashboard";
import { useToast } from "@/context/UIContext";

export const tailoringKeys = {
  all: ["tailoring"],
  detail: (id) => [...tailoringKeys.all, "detail", id],
  history: (resumeId) => [...tailoringKeys.all, "history", resumeId],
};

/**
 * Fetch a single tailoring result by ID.
 */
export function useTailoring(id) {
  return useQuery({
    queryKey: tailoringKeys.detail(id),
    queryFn: () => tailoringApi.get(id).then((d) => d.tailoring),
    enabled: !!id,
  });
}

/**
 * Fetch tailoring history for a resume.
 */
export function useTailoringHistory(resumeId) {
  return useQuery({
    queryKey: tailoringKeys.history(resumeId),
    queryFn: () => tailoringApi.history(resumeId).then((d) => d.tailorings),
    enabled: !!resumeId,
  });
}

/**
 * Mutation — tailor a resume version against a JD.
 */
export function useTailorResume() {
  const qc = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: ({ versionId, jobDescription, jobTitle, companyName }) =>
      tailoringApi.tailor(versionId, { jobDescription, jobTitle, companyName }),
    onSuccess: (data) => {
      // Invalidate history for this resume
      if (data?.tailoring?.resumeId) {
        qc.invalidateQueries({
          queryKey: tailoringKeys.history(data.tailoring.resumeId),
        });
      }
      qc.invalidateQueries({ queryKey: dashboardKey });
      toast.success(
        "Resume tailored",
        `Match score ${data?.tailoring?.matchScore ?? "—"} / 100`
      );
    },
    onError: (e) => toast.error("Tailoring failed", e?.message),
  });
}

/**
 * Mutation — delete a tailoring record.
 */
export function useDeleteTailoring() {
  const qc = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: ({ tailoringId, resumeId }) =>
      tailoringApi.remove(tailoringId).then(() => resumeId),
    onSuccess: (resumeId) => {
      if (resumeId) {
        qc.invalidateQueries({
          queryKey: tailoringKeys.history(resumeId),
        });
      }
      qc.invalidateQueries({ queryKey: dashboardKey });
      toast.info("Tailoring deleted");
    },
    onError: (e) => toast.error("Couldn't delete tailoring", e?.message),
  });
}
