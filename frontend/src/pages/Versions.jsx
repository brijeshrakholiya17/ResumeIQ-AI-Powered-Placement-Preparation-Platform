import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Layers,
  FileText,
  PenLine,
  ChevronRight,
  ChevronDown,
  Search,
  Trash2,
  AlertTriangle,
  Target,
  ExternalLink,
  Plus,
  Loader2,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { SearchInput } from "@/components/ui/Input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { cn, relativeTime } from "@/lib/utils";
import { useAllVersions } from "@/hooks/useAnalytics";
import { useResumesList, useDeleteResume } from "@/hooks/useResumes";
import { UploadDropzone } from "@/components/resume/UploadDropzone";

const VERSION_FILTERS = [
  { key: "all", label: "All versions" },
  { key: "upload", label: "Uploads" },
  { key: "rewrite", label: "Rewrites" },
];

/**
 * Determine a display role for a resume from its parsed sections.
 */
function getResumeRole(resume) {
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
  return "Software Developer";
}

export default function Versions() {
  const nav = useNavigate();
  const [activeTab, setActiveTab] = useState("resumes");
  const [versionFilter, setVersionFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [expandedResumeIds, setExpandedResumeIds] = useState(new Set());
  const [deleteModalResume, setDeleteModalResume] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const { data: resumes, isLoading: resumesLoading } = useResumesList();
  const { data: versionsData, isLoading: versionsLoading, error: versionsError } = useAllVersions();
  const deleteResumeMutation = useDeleteResume();

  const versions = useMemo(() => versionsData?.versions || [], [versionsData?.versions]);
  const totals = versionsData?.totals || { all: 0, uploads: 0, rewrites: 0 };
  const totalResumes = resumes?.length || 0;

  // Group versions by resumeId for easy inspection
  const versionsByResumeId = useMemo(() => {
    const map = new Map();
    for (const v of versions) {
      const rid = String(v.resumeId);
      if (!map.has(rid)) {
        map.set(rid, []);
      }
      map.get(rid).push(v);
    }
    return map;
  }, [versions]);

  // Filtered resumes list
  const filteredResumes = useMemo(() => {
    if (!resumes) return [];
    if (!query.trim()) return resumes;
    const q = query.toLowerCase();
    return resumes.filter((r) => {
      const role = getResumeRole(r).toLowerCase();
      const title = (r.title || "").toLowerCase();
      const skills = (r.currentVersionId?.parsedSections?.skills || []).map((s) => s.toLowerCase());
      return title.includes(q) || role.includes(q) || skills.some((s) => s.includes(q));
    });
  }, [resumes, query]);

  // Filtered versions list (for flat timeline tab)
  const filteredVersions = useMemo(() => {
    let v = versions;
    if (versionFilter === "upload") v = v.filter((x) => x.sourceType === "upload");
    if (versionFilter === "rewrite") v = v.filter((x) => x.sourceType === "rewrite");
    if (query.trim()) {
      const q = query.toLowerCase();
      v = v.filter(
        (x) =>
          x.resumeTitle?.toLowerCase().includes(q) ||
          x.label?.toLowerCase().includes(q)
      );
    }
    return v;
  }, [versions, versionFilter, query]);

  function toggleResumeExpand(resumeId, e) {
    e.stopPropagation();
    setExpandedResumeIds((prev) => {
      const next = new Set(prev);
      if (next.has(resumeId)) {
        next.delete(resumeId);
      } else {
        next.add(resumeId);
      }
      return next;
    });
  }

  async function handleConfirmDelete() {
    if (!deleteModalResume) return;
    try {
      await deleteResumeMutation.mutateAsync(deleteModalResume._id);
      setDeleteModalResume(null);
    } catch {
      // Error handled in hook toast
    }
  }

  function handleUploaded(newResume) {
    setIsUploading(false);
    nav(`/resumes/${newResume._id}`);
  }

  const isLoading = resumesLoading || versionsLoading;

  if (isLoading) return <VersionsSkeleton />;

  if (versionsError) {
    return (
      <EmptyState
        icon={Layers}
        title="Couldn't load versions"
        description={versionsError.message}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resumes & Versions"
        description="Manage your resumes, inspect version iterations, and maintain clean resume history."
        actions={
          <Button
            variant="accent"
            size="sm"
            onClick={() => setIsUploading(!isUploading)}
            className="gap-1.5"
          >
            <Plus size={15} />
            {isUploading ? "Close Upload" : "Upload New Resume"}
          </Button>
        }
      />

      {/* Upload Drawer / Card */}
      {isUploading && (
        <Card className="border-[var(--accent)]/30 bg-[var(--surface)] shadow-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Upload a new resume</CardTitle>
                <CardDescription className="mt-0.5">
                  Upload a PDF resume. It will be parsed and registered as version V1.
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setIsUploading(false)}>
                Cancel
              </Button>
            </div>
          </CardHeader>
          <div className="px-5 pb-5">
            <UploadDropzone onUploaded={handleUploaded} compact />
          </div>
        </Card>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <TotalCard label="Resumes" value={totalResumes} icon={FileText} />
        <TotalCard label="Total Versions" value={totals.all} icon={Layers} />
        <TotalCard label="Original Uploads" value={totals.uploads} icon={FileText} />
        <TotalCard label="AI Rewrites" value={totals.rewrites} icon={PenLine} accent />
      </div>

      {/* Tabs & Search Controls */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <TabsList>
            <TabsTrigger value="resumes">
              Resumes ({totalResumes})
            </TabsTrigger>
            <TabsTrigger value="versions">
              All Versions ({totals.all})
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {activeTab === "versions" && (
              <div className="inline-flex items-center gap-1 bg-[var(--surface-2)] border border-[var(--border)] p-1 rounded-full shrink-0">
                {VERSION_FILTERS.map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setVersionFilter(f.key)}
                    className={cn(
                      "h-7 px-3 text-xs font-medium rounded-full transition-colors",
                      versionFilter === f.key
                        ? "bg-[var(--ink)] text-[var(--bg)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}

            <SearchInput
              className="w-full sm:w-[280px]"
              placeholder={activeTab === "resumes" ? "Search resumes by name, role..." : "Search version label..."}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              leftIcon={<Search size={14} />}
            />
          </div>
        </div>

        {/* TAB 1: RESUMES & VERSIONS (GROUPED) */}
        <TabsContent value="resumes" className="mt-4 space-y-3">
          {filteredResumes.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No resumes found"
              description={
                totalResumes === 0
                  ? "Upload your first resume to view and manage versions."
                  : "No resumes match your search query."
              }
              action={
                <Button variant="outline" size="sm" onClick={() => setIsUploading(true)}>
                  <Plus size={14} className="mr-1.5" /> Upload Resume
                </Button>
              }
            />
          ) : (
            filteredResumes.map((resume) => {
              const role = getResumeRole(resume);
              const resumeVersions = versionsByResumeId.get(String(resume._id)) || [];
              const isExpanded = expandedResumeIds.has(resume._id);
              const skills = resume.currentVersionId?.parsedSections?.skills || [];
              const versionCount = Math.max(resume.latestVersionNumber || 0, resumeVersions.length, 1);

              return (
                <Card
                  key={resume._id}
                  className="p-5 transition-all duration-200 hover:border-[var(--border-strong,var(--border))] hover:shadow-card group"
                >
                  {/* Top row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <div className="h-11 w-11 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-strong)] flex items-center justify-center shrink-0">
                        <FileText size={18} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3
                            onClick={() => nav(`/resumes/${resume._id}`)}
                            className="font-display text-base font-bold text-[var(--ink)] hover:text-[var(--accent-strong)] cursor-pointer truncate"
                          >
                            {resume.title}
                          </h3>

                          {/* Role Badge */}
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--ink)] border border-[var(--border)]">
                            <Target size={11} className="text-[var(--accent)]" />
                            {role}
                          </span>

                          {/* Version Count Badge */}
                          <Badge tone="neutral" className="gap-1 text-[10px]">
                            <Layers size={11} />
                            {versionCount} version{versionCount > 1 ? "s" : ""}
                          </Badge>
                        </div>

                        {/* Metadata & Skills */}
                        <div className="flex items-center gap-3 mt-1.5 flex-wrap text-xs text-[var(--ink-muted)]">
                          <span>Updated {relativeTime(resume.updatedAt)}</span>

                          {skills.length > 0 && (
                            <div className="flex items-center gap-1">
                              <span className="opacity-60">•</span>
                              {skills.slice(0, 3).map((s) => (
                                <span
                                  key={s}
                                  className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-2)] border border-[var(--border)] font-medium"
                                >
                                  {s}
                                </span>
                              ))}
                              {skills.length > 3 && (
                                <span className="text-[10px] opacity-70">
                                  +{skills.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {/* Toggle version breakdown button */}
                      {resumeVersions.length > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => toggleResumeExpand(resume._id, e)}
                          className="h-9 text-xs gap-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        >
                          <span>{isExpanded ? "Hide Versions" : "View Versions"}</span>
                          {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </Button>
                      )}

                      {/* Open resume */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => nav(`/resumes/${resume._id}`)}
                        className="h-9 text-xs gap-1"
                      >
                        <span>Open</span>
                        <ExternalLink size={12} />
                      </Button>

                      {/* Delete resume button */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteModalResume(resume);
                        }}
                        className="h-9 w-9 p-0 text-[var(--ink-muted)] hover:text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-red-950/30 transition-colors"
                        title="Delete Resume"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>

                  {/* Expandable Version Details List */}
                  {isExpanded && resumeVersions.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-[var(--border)] space-y-2">
                      <div className="text-xs font-semibold text-[var(--ink-muted)] px-1 uppercase tracking-wider">
                        Version History ({resumeVersions.length})
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {resumeVersions.map((v) => {
                          const isUpload = v.sourceType === "upload";
                          return (
                            <div
                              key={v.id}
                              onClick={() => nav(`/resumes/${resume._id}`)}
                              className="flex items-center justify-between p-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/50 hover:bg-[var(--surface-2)] cursor-pointer transition-colors"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div
                                  className={cn(
                                    "h-8 w-8 rounded-lg flex items-center justify-center shrink-0",
                                    isUpload
                                      ? "bg-[var(--surface)] text-[var(--ink-muted)] border border-[var(--border)]"
                                      : "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                                  )}
                                >
                                  {isUpload ? <FileText size={14} /> : <PenLine size={14} />}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[var(--ink)] truncate">
                                    {v.label}
                                  </div>
                                  <div className="text-[10px] text-[var(--ink-muted)]">
                                    {isUpload ? "Uploaded" : "Rewritten"} {relativeTime(v.createdAt)}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0 ml-2">
                                {v.score != null && (
                                  <Badge tone="accent" className="text-[10px] font-bold">
                                    ATS {v.score}
                                  </Badge>
                                )}
                                <Badge tone={isUpload ? "neutral" : "accent"} className="text-[10px] capitalize">
                                  {v.sourceType}
                                </Badge>
                                <ChevronRight size={13} className="text-[var(--ink-muted)]" />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })
          )}
        </TabsContent>

        {/* TAB 2: ALL VERSIONS TIMELINE (FLAT) */}
        <TabsContent value="versions" className="mt-4 space-y-3">
          {filteredVersions.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="No versions match"
              description={
                versions.length === 0
                  ? "Upload a resume to start creating versions."
                  : "Try a different filter or search term."
              }
            />
          ) : (
            filteredVersions.map((v) => (
              <VersionRow
                key={v.id}
                version={v}
                onClick={() => nav(`/resumes/${v.resumeId}`)}
              />
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation Modal */}
      {deleteModalResume && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-[#DC2626]">
              <div className="h-10 w-10 rounded-2xl bg-[#FEF2F2] dark:bg-red-950/40 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} />
              </div>
              <h3 className="text-base font-bold text-[var(--ink)]">Delete Resume?</h3>
            </div>

            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <strong className="text-[var(--ink)] font-semibold">{deleteModalResume.title}</strong> and all its versions? This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteModalResume(null)}
                disabled={deleteResumeMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={handleConfirmDelete}
                disabled={deleteResumeMutation.isPending}
                className="bg-[#DC2626] hover:bg-[#B91C1C] text-white gap-1.5"
              >
                {deleteResumeMutation.isPending ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={14} /> Delete Resume
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function VersionRow({ version, onClick }) {
  const isUpload = version.sourceType === "upload";
  return (
    <Card onClick={onClick} className="cursor-pointer flex items-center gap-4 hover:border-[var(--border-strong,var(--border))] hover:shadow-card transition-all">
      <div
        className={cn(
          "h-12 w-12 rounded-2xl flex items-center justify-center shrink-0",
          isUpload
            ? "bg-[var(--surface-2)] text-[var(--ink-muted)]"
            : "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
        )}
      >
        {isUpload ? <FileText size={18} /> : <PenLine size={18} />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-display text-base font-semibold tabular">
            {version.label}
          </span>
          <span className="text-[var(--ink-muted)] text-sm truncate">
            {version.resumeTitle}
          </span>
        </div>
        <div className="text-xs text-[var(--ink-muted)] mt-0.5">
          {isUpload ? "Uploaded" : "Rewritten"} {relativeTime(version.createdAt)}
        </div>
      </div>

      {version.score != null ? (
        <div className="text-right shrink-0">
          <div className="font-display tabular text-xl font-semibold">
            {version.score}
          </div>
          <div className="text-[10px] uppercase tracking-wide text-[var(--ink-muted)]">
            ATS
          </div>
        </div>
      ) : (
        <Badge tone="neutral">No score</Badge>
      )}

      <Badge tone={isUpload ? "neutral" : "accent"} className="capitalize">
        {version.sourceType}
      </Badge>

      <ChevronRight size={16} className="text-[var(--ink-muted)]" />
    </Card>
  );
}

function TotalCard({ label, value, icon: Icon, accent }) {
  return (
    <Card variant={accent ? "accent" : "default"}>
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "h-10 w-10 rounded-2xl flex items-center justify-center shrink-0",
            accent
              ? "bg-white/15 text-white"
              : "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
          )}
        >
          <Icon size={16} />
        </div>
        <div className="flex-1 min-w-0">
          <div
            className={cn(
              "text-xs truncate",
              accent ? "text-white/70" : "text-[var(--ink-muted)]"
            )}
          >
            {label}
          </div>
          <div className="font-display tabular text-2xl font-semibold tracking-tight">
            {value}
          </div>
        </div>
      </div>
    </Card>
  );
}

function VersionsSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-1/3 rounded-2xl" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[80px] rounded-2xl" />
        ))}
      </div>
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-[90px] rounded-2xl" />
      ))}
    </div>
  );
}
