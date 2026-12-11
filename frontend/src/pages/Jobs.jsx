import { useState, useEffect, useMemo, useRef } from "react";
import {
  Briefcase,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  FileText,
  Plus,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Target,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { JobCard } from "@/components/jobs/JobCard";
import { JobFilters } from "@/components/jobs/JobFilters";
import { COUNTRIES, INITIAL_FILTERS } from "@/components/jobs/jobConstants";
import { JobDrawer } from "@/components/jobs/JobDrawer";
import { UploadDropzone } from "@/components/resume/UploadDropzone";
import { useResumesList } from "@/hooks/useResumes";
import { useJobs, jobsKeys } from "@/hooks/useJobs";
import { jobsApi } from "@/api/jobs";
import { useToast } from "@/context/UIContext";
import { useQueryClient } from "@tanstack/react-query";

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
  const { data: resumes, isLoading: resumesLoading } = useResumesList();

  const [userSelectedResumeId, setUserSelectedResumeId] = useState(null);
  const selectedResumeId = userSelectedResumeId || (resumes?.length ? resumes[0]._id : null);

  const [selectedCountry, setSelectedCountry] = useState("india");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [isUploading, setIsUploading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedJobForDrawer, setSelectedJobForDrawer] = useState(null);

  const toast = useToast();
  const qc = useQueryClient();
  const searchDebounceTimer = useRef(null);

  // Debounce search input changes by 300ms to avoid unnecessary API requests while typing
  useEffect(() => {
    if (searchDebounceTimer.current) {
      clearTimeout(searchDebounceTimer.current);
    }
    searchDebounceTimer.current = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);

    return () => {
      if (searchDebounceTimer.current) {
        clearTimeout(searchDebounceTimer.current);
      }
    };
  }, [searchInput]);

  const { data, isLoading, isFetching, error, isError } = useJobs(
    selectedResumeId,
    page,
    null,
    selectedCountry,
    debouncedSearch,
    filters
  );

  const jobs = data?.jobs || [];
  const detectedRole = data?.targetRole || data?.role;
  const matchedSkills = data?.skills || [];
  const totalJobs = data?.total || 0;
  const availableSources = data?.availableSources || [];

  // Count active non-default filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.workMode !== "all") count++;
    if (filters.employmentType.length > 0) count += filters.employmentType.length;
    if (filters.experienceLevel.length > 0) count += filters.experienceLevel.length;
    if (filters.minScore > 0) count++;
    if (filters.source.length > 0) count += filters.source.length;
    return count;
  }, [filters]);

  const hasActiveFiltersOrSearch = activeFilterCount > 0 || debouncedSearch.length > 0;

  function handleResumeSelect(id) {
    setUserSelectedResumeId(id);
    setPage(1);
    setSearchInput("");
    setDebouncedSearch("");
    setFilters(INITIAL_FILTERS);
  }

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
        null,
        selectedCountry,
        true, // forceRefresh
        {
          search: debouncedSearch,
          ...filters,
        }
      );

      qc.setQueryData(
        jobsKeys.forResume(selectedResumeId, page, null, selectedCountry, debouncedSearch, filters),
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
    handleResumeSelect(newResume._id);
    setIsUploading(false);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    if (searchDebounceTimer.current) {
      clearTimeout(searchDebounceTimer.current);
    }
    setDebouncedSearch(searchInput.trim());
    setPage(1);
  }

  function handleClearSearch() {
    setSearchInput("");
    setDebouncedSearch("");
    setPage(1);
  }

  function handleWorkModeChange(mode) {
    setFilters((prev) => ({ ...prev, workMode: mode }));
    setPage(1);
  }

  function handleToggleEmploymentType(type) {
    setFilters((prev) => {
      const exists = prev.employmentType.includes(type);
      const next = exists
        ? prev.employmentType.filter((t) => t !== type)
        : [...prev.employmentType, type];
      return { ...prev, employmentType: next };
    });
    setPage(1);
  }

  function handleToggleExperienceLevel(level) {
    setFilters((prev) => {
      const exists = prev.experienceLevel.includes(level);
      const next = exists
        ? prev.experienceLevel.filter((l) => l !== level)
        : [...prev.experienceLevel, level];
      return { ...prev, experienceLevel: next };
    });
    setPage(1);
  }

  function handleMinScoreChange(score) {
    setFilters((prev) => ({ ...prev, minScore: prev.minScore === score ? 0 : score }));
    setPage(1);
  }

  function handleToggleSource(sourceName) {
    setFilters((prev) => {
      const exists = prev.source.includes(sourceName);
      const next = exists
        ? prev.source.filter((s) => s !== sourceName)
        : [...prev.source, sourceName];
      return { ...prev, source: next };
    });
    setPage(1);
  }

  function handleResetFiltersOnly() {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  }

  function handleResetAll() {
    setSearchInput("");
    setDebouncedSearch("");
    setFilters(INITIAL_FILTERS);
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
                    onClick={() => handleResumeSelect(r._id)}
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

          {/* Modular Job Filters Component */}
          {selectedResume && (
            <JobFilters
              countries={COUNTRIES}
              selectedCountry={selectedCountry}
              onCountryChange={handleCountryChange}
              detectedRole={detectedRole}
              currentCountryObj={currentCountryObj}
              totalJobs={totalJobs}
              isLoading={isLoading}
              matchedSkills={matchedSkills}
              searchInput={searchInput}
              onSearchInputChange={setSearchInput}
              onSearchSubmit={handleSearchSubmit}
              onClearSearch={handleClearSearch}
              filters={filters}
              onWorkModeChange={handleWorkModeChange}
              onToggleEmploymentType={handleToggleEmploymentType}
              onToggleExperienceLevel={handleToggleExperienceLevel}
              onMinScoreChange={handleMinScoreChange}
              onToggleSource={handleToggleSource}
              onResetFiltersOnly={handleResetFiltersOnly}
              onResetAll={handleResetAll}
              isFilterPanelOpen={isFilterPanelOpen}
              setIsFilterPanelOpen={setIsFilterPanelOpen}
              availableSources={availableSources}
              activeFilterCount={activeFilterCount}
              hasActiveFiltersOrSearch={hasActiveFiltersOrSearch}
              debouncedSearch={debouncedSearch}
            />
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
                  <JobCard
                    key={job.jobId}
                    job={job}
                    onSelect={setSelectedJobForDrawer}
                  />
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1 || isFetching || isRefreshing}
                  aria-label="Go to previous page"
                >
                  <ChevronLeft size={14} /> Previous
                </Button>
                <span className="text-sm text-[var(--ink-muted)] font-medium">
                  {isFetching || isRefreshing ? (
                    <span className="flex items-center gap-1.5">
                      <Loader2 size={14} className="animate-spin" /> Loading...
                    </span>
                  ) : (
                    `Page ${data?.page || page} of ${data?.totalPages || 1}`
                  )}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page >= (data?.totalPages || 1) || isFetching || isRefreshing}
                  aria-label="Go to next page"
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
              title={
                debouncedSearch && activeFilterCount > 0
                  ? `No jobs found matching "${debouncedSearch}" with active filters in ${currentCountryObj.label}`
                  : debouncedSearch
                  ? `No jobs found matching "${debouncedSearch}" in ${currentCountryObj.label}`
                  : activeFilterCount > 0
                  ? `No jobs match the selected filters in ${currentCountryObj.label}`
                  : `No matching jobs found in ${currentCountryObj.label}`
              }
              description={
                hasActiveFiltersOrSearch
                  ? "Try clearing your search term, adjusting filters, or selecting 'Worldwide Remote'."
                  : "Try switching country to 'Worldwide Remote' or 'All Locations' to see more positions."
              }
              action={
                <div className="flex items-center gap-2 flex-wrap justify-center">
                  {hasActiveFiltersOrSearch && (
                    <Button variant="accent" size="sm" onClick={handleResetAll}>
                      Reset Search & Filters
                    </Button>
                  )}
                  {selectedCountry !== "remote" && (
                    <Button
                      variant={hasActiveFiltersOrSearch ? "outline" : "accent"}
                      size="sm"
                      onClick={() => handleCountryChange("remote")}
                    >
                      Try Worldwide Remote
                    </Button>
                  )}
                </div>
              }
            />
          )}

          {/* Slide-out Job Details Drawer */}
          <JobDrawer
            isOpen={!!selectedJobForDrawer}
            onClose={() => setSelectedJobForDrawer(null)}
            job={selectedJobForDrawer}
          />
        </>
      )}
    </div>
  );
}
