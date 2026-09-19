import { useState, useEffect } from "react";
import {
  Briefcase,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  FileText,
  Plus,
  Search,
  Loader2,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  Target,
  Globe2,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { JobCard } from "@/components/jobs/JobCard";
import { UploadDropzone } from "@/components/resume/UploadDropzone";
import { useResumesList } from "@/hooks/useResumes";
import { useJobs, jobsKeys } from "@/hooks/useJobs";
import { jobsApi } from "@/api/jobs";
import { useToast } from "@/context/UIContext";
import { useQueryClient } from "@tanstack/react-query";

const COUNTRIES = [
  { id: "india", label: "India", flag: "🇮🇳" },
  { id: "remote", label: "Worldwide Remote", flag: "🌐" },
  { id: "us", label: "United States", flag: "🇺🇸" },
  { id: "uk", label: "United Kingdom", flag: "🇬🇧" },
  { id: "all", label: "All Locations", flag: "🌍" },
];

/**
 * Determine a display role for a resume from its parsed sections.
 */
function getResumeDisplayRole(resume) {
  const basics = resume?.currentVersionId?.parsedSections?.basics;
  const rawTitle = basics?.title?.trim();
  const expRole = resume?.currentVersionId?.parsedSections?.experience?.[0]?.role?.trim();
  const skills = resume?.currentVersionId?.parsedSections?.skills || [];

  if (rawTitle && !/candidate|resume|curriculum vitae/i.test(rawTitle)) {
    if (/full.?stack/i.test(rawTitle)) return "Full Stack Developer";
    if (/backend/i.test(rawTitle)) return "Backend Developer";
    if (/frontend/i.test(rawTitle)) return "Frontend Developer";
    if (/ai\b|machine learning/i.test(rawTitle)) return "AI Engineer";
    if (/student|fresher|intern/i.test(rawTitle)) {
      if (/computer/i.test(rawTitle)) return "Software Engineer";
    }
    return rawTitle;
  }
  if (expRole) return expRole;

  const s = skills.join(" ").toLowerCase();
  if (/machine learning|tensorflow|pytorch|deep learning|nlp|ai\b/i.test(s)) return "AI Engineer";
  if ((/react|vue|frontend/i.test(s) && /node|express|backend/i.test(s)) || /full.?stack/i.test(s)) return "Full Stack Developer";
  if (/node|express|backend|mongo|sql/i.test(s)) return "Backend Developer";
  if (/react|vue|frontend|css|html/i.test(s)) return "Frontend Developer";
  if (/docker|kubernetes|aws|devops/i.test(s)) return "DevOps Engineer";
  return "Software Developer";
}

export default function Jobs() {
  const [selectedResumeId, setSelectedResumeId] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState("india");
  const [customRole, setCustomRole] = useState("");
  const [activeRoleFilter, setActiveRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [isUploading, setIsUploading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const toast = useToast();
  const qc = useQueryClient();

  const { data: resumes, isLoading: resumesLoading } = useResumesList();
  const { data, isLoading, isFetching, error, isError } = useJobs(
    selectedResumeId,
    page,
    activeRoleFilter || null,
    selectedCountry
  );

  const jobs = data?.jobs || [];
  const detectedRole = data?.targetRole || data?.role;
  const matchedSkills = data?.skills || [];
  const totalJobs = data?.total || 0;

  // Auto-select first resume on load
  useEffect(() => {
    if (!selectedResumeId && resumes?.length) {
      setSelectedResumeId(resumes[0]._id);
    }
  }, [resumes, selectedResumeId]);

  // Reset page and custom filter when selected resume changes
  useEffect(() => {
    setPage(1);
    setCustomRole("");
    setActiveRoleFilter("");
  }, [selectedResumeId]);

  // Reset page when country changes
  function handleCountryChange(countryId) {
    setSelectedCountry(countryId);
    setPage(1);
  }

  // Force fresh query bypassing backend cache
  async function handleRefresh() {
    if (!selectedResumeId || isRefreshing) return;
    setIsRefreshing(true);
    try {
      const fresh = await jobsApi.getForResume(
        selectedResumeId,
        page,
        activeRoleFilter || null,
        selectedCountry,
        true // forceRefresh
      );

      qc.setQueryData(
        jobsKeys.forResume(selectedResumeId, page, activeRoleFilter || null, selectedCountry),
        fresh
      );

      const countryLabel = COUNTRIES.find((c) => c.id === selectedCountry)?.label || selectedCountry;
      toast.success(
        "Jobs refreshed",
        `Loaded ${fresh?.jobs?.length || 0} latest positions for ${countryLabel}`
      );
    } catch (err) {
      toast.error("Refresh failed", err?.message || "Could not fetch fresh jobs");
    } finally {
      setIsRefreshing(false);
    }
  }

  function handleUploaded(newResume) {
    setSelectedResumeId(newResume._id);
    setIsUploading(false);
  }

  function handleRoleSearchSubmit(e) {
    e.preventDefault();
    setActiveRoleFilter(customRole.trim());
    setPage(1);
  }

  function handleClearRoleFilter() {
    setCustomRole("");
    setActiveRoleFilter("");
    setPage(1);
  }

  const selectedResume = resumes?.find((r) => r._id === selectedResumeId);
  const currentCountryObj = COUNTRIES.find((c) => c.id === selectedCountry) || COUNTRIES[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Role-Matched Jobs"
        description="Select your resume to discover positions tailored to your specific role, tech stack, and country"
        actions={
          selectedResumeId && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isFetching || isRefreshing}
              className="gap-2"
            >
              <RefreshCw
                size={14}
                className={isFetching || isRefreshing ? "animate-spin text-[var(--accent)]" : ""}
              />
              {isRefreshing ? "Refreshing..." : "Refresh Jobs"}
            </Button>
          )
        }
      />

      {/* Resume selector skeleton */}
      {resumesLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Skeleton className="h-[90px] rounded-2xl" />
          <Skeleton className="h-[90px] rounded-2xl" />
          <Skeleton className="h-[90px] rounded-2xl" />
        </div>
      )}

      {/* Upload dropzone when no resumes or upload mode */}
      {!resumesLoading && (resumes?.length === 0 || isUploading) && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Upload a resume</CardTitle>
                <CardDescription className="mt-1">
                  Upload your resume to get role-specific job recommendations
                </CardDescription>
              </div>
              {resumes?.length > 0 && (
                <Button variant="ghost" onClick={() => setIsUploading(false)}>
                  Cancel
                </Button>
              )}
            </div>
          </CardHeader>
          <div className="px-5 pb-5">
            <UploadDropzone onUploaded={handleUploaded} compact />
          </div>
        </Card>
      )}

      {/* Main content */}
      {!resumesLoading && resumes?.length > 0 && !isUploading && (
        <>
          {/* Top Resume Selector Cards */}
          <Card className="overflow-hidden border-[var(--border)]">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base">Select Resume</CardTitle>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--ink-muted)] font-semibold">
                      {resumes.length} available
                    </span>
                  </div>
                  <CardDescription className="mt-0.5 text-xs">
                    Choose which resume to match jobs against based on its target role and tech stack
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => setIsUploading(true)}>
                  <Plus size={14} className="mr-1.5" /> Upload new
                </Button>
              </div>
            </CardHeader>

            {/* Resume Selection Grid */}
            <div className="p-5 pt-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {resumes.map((r) => {
                const isSelected = selectedResumeId === r._id;
                const role = getResumeDisplayRole(r);
                const skills = r.currentVersionId?.parsedSections?.skills || [];

                return (
                  <button
                    key={r._id}
                    onClick={() => setSelectedResumeId(r._id)}
                    className={`relative text-left p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between gap-3 ${
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]/50 shadow-md ring-2 ring-[var(--accent)]/30"
                        : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/40 hover:bg-[var(--surface-2)]/60"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? "bg-[var(--accent-strong)] text-white shadow-sm"
                              : "bg-[var(--surface-2)] text-[var(--ink-muted)]"
                          }`}
                        >
                          <FileText size={16} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[var(--ink)] truncate" title={r.title}>
                            {r.title}
                          </div>
                          <div className="text-[11px] text-[var(--ink-muted)] font-medium">
                            Version {r.latestVersionNumber || 1}
                          </div>
                        </div>
                      </div>

                      {isSelected && (
                        <CheckCircle2 size={18} className="text-[var(--accent-strong)] shrink-0 mt-0.5" />
                      )}
                    </div>

                    {/* Role Badge */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-[var(--ink-muted)] font-medium">Target Role:</span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md truncate ${
                          isSelected
                            ? "bg-[var(--accent-strong)] text-white shadow-xs"
                            : "bg-[var(--surface-2)] text-[var(--ink)] border border-[var(--border)]"
                        }`}
                      >
                        <Target size={11} className="shrink-0" />
                        {role}
                      </span>
                    </div>

                    {/* Skills pills preview */}
                    {skills.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {skills.slice(0, 3).map((s) => (
                          <span
                            key={s}
                            className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--ink-muted)] border border-[var(--border)] font-medium"
                          >
                            {s}
                          </span>
                        ))}
                        {skills.length > 3 && (
                          <span className="text-[10px] px-1 py-0.5 text-[var(--ink-muted)] opacity-70">
                            +{skills.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Country Selection & Active Role Bar */}
          {selectedResume && (
            <div className="space-y-3">
              {/* Country Selection Pills */}
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex-wrap">
                <div className="flex items-center gap-2">
                  <Globe2 size={16} className="text-[var(--accent)] shrink-0" />
                  <span className="text-xs font-bold text-[var(--ink)]">Select Country:</span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {COUNTRIES.map((c) => {
                    const isCountryActive = selectedCountry === c.id;
                    return (
                      <button
                        key={c.id}
                        onClick={() => handleCountryChange(c.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                          isCountryActive
                            ? "bg-[var(--accent-strong)] text-white shadow-sm ring-2 ring-[var(--accent)]/30"
                            : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-3,var(--surface-2))]"
                        }`}
                      >
                        <span>{c.flag}</span>
                        <span>{c.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Role Filter & Search Bar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-8 w-8 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)] flex items-center justify-center shrink-0">
                    <Sparkles size={16} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-[var(--ink-muted)] font-medium">Matching role:</span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)] border border-[var(--accent)]/30">
                        {activeRoleFilter || detectedRole || "Software Developer"}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--ink)] border border-[var(--border)]">
                        {currentCountryObj.flag} {currentCountryObj.label}
                      </span>
                      {totalJobs > 0 && !isLoading && (
                        <span className="text-xs text-emerald-600 font-semibold dark:text-emerald-400">
                          ({totalJobs} matched jobs)
                        </span>
                      )}
                    </div>
                    {matchedSkills.length > 0 && (
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        <span className="text-[11px] text-[var(--ink-muted)] font-medium">Skills:</span>
                        {matchedSkills.slice(0, 6).map((sk) => (
                          <span
                            key={sk}
                            className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--ink)] font-medium border border-[var(--border)]"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Role Search / Refine Form */}
                <form onSubmit={handleRoleSearchSubmit} className="flex items-center gap-2 shrink-0">
                  <div className="relative">
                    <Search
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
                    />
                    <input
                      type="text"
                      value={customRole}
                      onChange={(e) => setCustomRole(e.target.value)}
                      placeholder={`Refine role (e.g. ${detectedRole || "Developer"})...`}
                      className="h-9 pl-8 pr-8 text-xs rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] w-52 md:w-60"
                    />
                    {customRole && (
                      <button
                        type="button"
                        onClick={() => setCustomRole("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                  <Button type="submit" size="sm" variant="outline" className="h-9 text-xs">
                    Filter
                  </Button>
                  {activeRoleFilter && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={handleClearRoleFilter}
                      className="h-9 text-xs text-[var(--ink-muted)]"
                    >
                      Reset
                    </Button>
                  )}
                </form>
              </div>
            </div>
          )}

          {/* Error state */}
          {isError && (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626]">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">Failed to load jobs</p>
                <p className="text-xs mt-0.5 opacity-80">{error?.message}</p>
              </div>
            </div>
          )}

          {/* Loading skeleton */}
          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-[280px] rounded-3xl" />
              ))}
            </div>
          )}

          {/* Jobs grid */}
          {!isLoading && !isError && jobs.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {jobs.map((job) => (
                  <JobCard key={job.jobId} job={job} />
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1 || isFetching || isRefreshing}
                >
                  <ChevronLeft size={14} /> Previous
                </Button>
                <span className="text-sm text-[var(--ink-muted)] font-medium">
                  {isFetching || isRefreshing ? (
                    <span className="flex items-center gap-1.5">
                      <Loader2 size={14} className="animate-spin" /> Loading...
                    </span>
                  ) : (
                    `Page ${page} of ${data?.totalPages || 1}`
                  )}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page >= (data?.totalPages || 1) || isFetching || isRefreshing}
                >
                  Next <ChevronRight size={14} />
                </Button>
              </div>
            </>
          )}

          {/* Empty state */}
          {!isLoading && !isError && jobs.length === 0 && selectedResumeId && (
            <EmptyState
              icon={Briefcase}
              title={`No ${activeRoleFilter || detectedRole || "matching"} jobs found in ${currentCountryObj.label}`}
              description="Try switching country to 'Worldwide Remote' or 'All Locations', or refine the role keywords."
              action={
                <div className="flex items-center gap-2">
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={() => handleCountryChange("remote")}
                  >
                    Try Worldwide Remote
                  </Button>
                  {(activeRoleFilter || selectedCountry !== "india") && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        handleClearRoleFilter();
                        setSelectedCountry("india");
                      }}
                    >
                      Reset Filters
                    </Button>
                  )}
                </div>
              }
            />
          )}
        </>
      )}
    </div>
  );
}
