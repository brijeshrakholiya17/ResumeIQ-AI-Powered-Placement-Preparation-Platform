import {
  Globe2,
  Sparkles,
  Search,
  X,
  SlidersHorizontal,
  RotateCcw,
  Wifi,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { COUNTRIES, INITIAL_FILTERS } from "./jobConstants";

export function JobFilters({
  countries = COUNTRIES,
  selectedCountry,
  onCountryChange,
  detectedRole,
  currentCountryObj,
  totalJobs,
  isLoading,
  matchedSkills = [],
  searchInput,
  onSearchInputChange,
  onSearchSubmit,
  onClearSearch,
  filters = INITIAL_FILTERS,
  onWorkModeChange,
  onToggleEmploymentType,
  onToggleExperienceLevel,
  onMinScoreChange,
  onToggleSource,
  onResetFiltersOnly,
  onResetAll,
  isFilterPanelOpen,
  setIsFilterPanelOpen,
  availableSources = [],
  activeFilterCount = 0,
  hasActiveFiltersOrSearch = false,
  debouncedSearch = "",
}) {
  const currentCountry = currentCountryObj || countries.find((c) => c.id === selectedCountry) || countries[0];

  return (
    <div className="space-y-3">
      {/* Country Selection Pills */}
      <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex-wrap">
        <div className="flex items-center gap-2">
          <Globe2 size={16} className="text-[var(--accent)] shrink-0" />
          <span className="text-xs font-bold text-[var(--ink)]">Select Country:</span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {countries.map((c) => {
            const isCountryActive = selectedCountry === c.id;
            return (
              <button
                key={c.id}
                onClick={() => onCountryChange(c.id)}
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

      {/* Role Info & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)] flex items-center justify-center shrink-0">
            <Sparkles size={16} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-[var(--ink-muted)] font-medium">Matching role:</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)] border border-[var(--accent)]/30">
                {detectedRole || "Software Developer"}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--ink)] border border-[var(--border)]">
                {currentCountry.flag} {currentCountry.label}
              </span>
              {totalJobs > 0 && !isLoading && (
                <span className="text-xs text-emerald-600 font-semibold dark:text-emerald-400">
                  ({totalJobs} matching jobs)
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

        {/* Search & Filter Controls Form */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <form onSubmit={onSearchSubmit} className="relative flex items-center">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] pointer-events-none"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => onSearchInputChange(e.target.value)}
              placeholder="Search jobs by keyword, title, skill..."
              className="h-9 pl-8 pr-8 text-xs rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] w-52 sm:w-64 transition-all"
              aria-label="Search jobs"
            />
            {searchInput && (
              <button
                type="button"
                onClick={onClearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] p-0.5 rounded-md"
                aria-label="Clear search input"
              >
                <X size={13} />
              </button>
            )}
          </form>

          {/* Filter Toggle Button */}
          <Button
            type="button"
            variant={isFilterPanelOpen || activeFilterCount > 0 ? "accent" : "outline"}
            size="sm"
            onClick={() => setIsFilterPanelOpen((prev) => !prev)}
            className="h-9 text-xs gap-1.5"
            aria-expanded={isFilterPanelOpen}
            aria-label="Toggle job filters"
          >
            <SlidersHorizontal size={13} />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-white text-[var(--accent-strong)] text-[10px] font-bold shadow-xs">
                {activeFilterCount}
              </span>
            )}
          </Button>

          {/* Clear all button if any active filter or search */}
          {hasActiveFiltersOrSearch && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onResetAll}
              className="h-9 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] gap-1 px-2.5"
              title="Reset search and filters"
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </Button>
          )}
        </div>
      </div>

      {/* Expandable Multi-Category Filter Panel */}
      {isFilterPanelOpen && (
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-4 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={14} className="text-[var(--accent)]" />
              <h4 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
                Filter Jobs
              </h4>
              {activeFilterCount > 0 && (
                <span className="text-[11px] text-[var(--accent-strong)] font-semibold">
                  ({activeFilterCount} active)
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={onResetFiltersOnly}
                  className="text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink)] font-medium flex items-center gap-1"
                >
                  <RotateCcw size={11} /> Clear filters
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsFilterPanelOpen(false)}
                className="text-[var(--ink-muted)] hover:text-[var(--ink)] p-1 rounded-md"
                aria-label="Close filters"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Work Mode */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-[var(--ink-muted)] uppercase tracking-wider block">
                Work Mode
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", label: "All Modes" },
                  { id: "remote", label: "Remote", icon: Wifi },
                  { id: "onsite", label: "On-site" },
                ].map((mode) => {
                  const isActive = filters.workMode === mode.id;
                  const IconComp = mode.icon;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onWorkModeChange(mode.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                        isActive
                          ? "bg-[var(--accent-strong)] text-white shadow-xs font-semibold"
                          : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--border)]"
                      }`}
                    >
                      {IconComp && <IconComp size={11} />}
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Employment Type */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-[var(--ink-muted)] uppercase tracking-wider block">
                Job Type
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "full-time", label: "Full-time" },
                  { id: "contract", label: "Contract" },
                  { id: "part-time", label: "Part-time" },
                  { id: "internship", label: "Internship" },
                ].map((type) => {
                  const isActive = filters.employmentType.includes(type.id);
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => onToggleEmploymentType(type.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs transition-all ${
                        isActive
                          ? "bg-[var(--accent-strong)] text-white font-semibold shadow-xs"
                          : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--border)] font-medium"
                      }`}
                    >
                      {isActive && <Check size={11} className="shrink-0" />}
                      {type.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Experience Level */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-[var(--ink-muted)] uppercase tracking-wider block">
                Experience Level
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "entry", label: "Entry / Fresher" },
                  { id: "mid", label: "Mid-level" },
                  { id: "senior", label: "Senior / Lead" },
                ].map((level) => {
                  const isActive = filters.experienceLevel.includes(level.id);
                  return (
                    <button
                      key={level.id}
                      type="button"
                      onClick={() => onToggleExperienceLevel(level.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs transition-all ${
                        isActive
                          ? "bg-[var(--accent-strong)] text-white font-semibold shadow-xs"
                          : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--border)] font-medium"
                      }`}
                    >
                      {isActive && <Check size={11} className="shrink-0" />}
                      {level.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Minimum Match Score */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-[var(--ink-muted)] uppercase tracking-wider block">
                Min Match Score
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { score: 0, label: "Any" },
                  { score: 75, label: "75%+" },
                  { score: 85, label: "85%+ Strong" },
                  { score: 90, label: "90%+ Top" },
                ].map((item) => {
                  const isActive = filters.minScore === item.score;
                  return (
                    <button
                      key={item.score}
                      type="button"
                      onClick={() => onMinScoreChange(item.score)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs transition-all ${
                        isActive
                          ? "bg-[var(--accent-strong)] text-white font-semibold shadow-xs"
                          : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--border)] font-medium"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Optional Provider Filter if sources available */}
          {availableSources.length > 1 && (
            <div className="pt-2 border-t border-[var(--border)] space-y-1.5">
              <label className="text-[11px] font-bold text-[var(--ink-muted)] uppercase tracking-wider block">
                Source / Provider
              </label>
              <div className="flex flex-wrap gap-1.5">
                {availableSources.map((src) => {
                  const isActive = filters.source.includes(src);
                  return (
                    <button
                      key={src}
                      type="button"
                      onClick={() => onToggleSource(src)}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] transition-all ${
                        isActive
                          ? "bg-[var(--accent-strong)] text-white font-semibold shadow-xs"
                          : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--border)]"
                      }`}
                    >
                      {isActive && <Check size={10} className="shrink-0" />}
                      {src}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Panel Footer */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border)]">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsFilterPanelOpen(false)}
              className="text-xs h-8"
            >
              Done
            </Button>
          </div>
        </div>
      )}

      {/* Active Filter Chips Bar */}
      {hasActiveFiltersOrSearch && (
        <div className="flex items-center gap-1.5 flex-wrap p-2.5 rounded-xl bg-[var(--surface-2)]/60 border border-[var(--border)] text-xs">
          <span className="text-[11px] font-medium text-[var(--ink-muted)]">Active:</span>

          {/* Search query chip */}
          {debouncedSearch && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-strong)] font-semibold border border-[var(--accent)]/30 text-[11px]">
              Search: &ldquo;{debouncedSearch}&rdquo;
              <button
                type="button"
                onClick={onClearSearch}
                className="hover:opacity-75"
                aria-label="Remove search filter"
              >
                <X size={11} />
              </button>
            </span>
          )}

          {/* Work mode chip */}
          {filters.workMode !== "all" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface)] text-[var(--ink)] font-medium border border-[var(--border)] text-[11px]">
              Mode: {filters.workMode === "remote" ? "Remote" : "On-site"}
              <button
                type="button"
                onClick={() => onWorkModeChange("all")}
                className="hover:opacity-75"
                aria-label="Remove work mode filter"
              >
                <X size={11} />
              </button>
            </span>
          )}

          {/* Employment type chips */}
          {filters.employmentType.map((type) => (
            <span
              key={type}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface)] text-[var(--ink)] font-medium border border-[var(--border)] text-[11px] capitalize"
            >
              {type}
              <button
                type="button"
                onClick={() => onToggleEmploymentType(type)}
                className="hover:opacity-75"
                aria-label={`Remove ${type} filter`}
              >
                <X size={11} />
              </button>
            </span>
          ))}

          {/* Experience level chips */}
          {filters.experienceLevel.map((lvl) => (
            <span
              key={lvl}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface)] text-[var(--ink)] font-medium border border-[var(--border)] text-[11px] capitalize"
            >
              {lvl === "entry" ? "Entry Level" : lvl === "mid" ? "Mid Level" : "Senior"}
              <button
                type="button"
                onClick={() => onToggleExperienceLevel(lvl)}
                className="hover:opacity-75"
                aria-label={`Remove ${lvl} filter`}
              >
                <X size={11} />
              </button>
            </span>
          ))}

          {/* Min score chip */}
          {filters.minScore > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface)] text-[var(--ink)] font-medium border border-[var(--border)] text-[11px]">
              ≥ {filters.minScore}% Match
              <button
                type="button"
                onClick={() => onMinScoreChange(0)}
                className="hover:opacity-75"
                aria-label="Remove match score filter"
              >
                <X size={11} />
              </button>
            </span>
          )}

          {/* Source chips */}
          {filters.source.map((src) => (
            <span
              key={src}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface)] text-[var(--ink)] font-medium border border-[var(--border)] text-[11px]"
            >
              via {src}
              <button
                type="button"
                onClick={() => onToggleSource(src)}
                className="hover:opacity-75"
                aria-label={`Remove ${src} filter`}
              >
                <X size={11} />
              </button>
            </span>
          ))}

          {/* Clear all inline link */}
          <button
            type="button"
            onClick={onResetAll}
            className="ml-auto text-[11px] text-[var(--accent-strong)] hover:underline font-semibold"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}

export default JobFilters;
