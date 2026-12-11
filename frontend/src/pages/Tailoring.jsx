import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { PDFDownloadLink } from "@react-pdf/renderer";
import {
  Target,
  Loader2,
  ArrowLeft,
  FileText,
  Sparkles,
  Briefcase,
  Building2,
  Download,
  Plus,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { KeywordChips } from "@/components/analysis/KeywordChips";
import { MatchGauge } from "@/components/tailoring/MatchGauge";
import { TailoredBullets } from "@/components/tailoring/TailoredBullets";
import { TailoredSkills } from "@/components/tailoring/TailoredSkills";
import { TailoringHistoryList } from "@/components/tailoring/TailoringHistoryList";
import { TailoredResumePreview } from "@/components/tailoring/TailoredResumePreview";
import { UploadDropzone } from "@/components/resume/UploadDropzone";
import { TailoredResumeDocument } from "@/components/export/TailoredResumeDocument";
import { DEFAULT_TEMPLATE_ID, getResumeTemplate } from "@/components/export/resumeTemplateRegistry";
import { useResumesList, useResume, useFullVersion } from "@/hooks/useResumes";
import { useAuth } from "@/context/AuthContext";
import {
  useTailoring,
  useTailoringHistory,
  useTailorResume,
  useDeleteTailoring,
} from "@/hooks/useTailoring";

export default function Tailoring() {
  // ─── State ───
  const { user } = useAuth();
  const location = useLocation();
  const [userSelectedResumeId, setUserSelectedResumeId] = useState(null);
  const [jobDescription, setJobDescription] = useState(
    () => location.state?.autoJob?.jobDescription || ""
  );
  const [jobTitle, setJobTitle] = useState(
    () => location.state?.autoJob?.jobTitle || ""
  );
  const [companyName, setCompanyName] = useState(
    () => location.state?.autoJob?.companyName || ""
  );
  const [activeTailoringId, setActiveTailoringId] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(DEFAULT_TEMPLATE_ID);
  const [isUploading, setIsUploading] = useState(false);
  const [tab, setTab] = useState("keywords");
  const [tailoringProgress, setTailoringProgress] = useState(0);
  const [loadingPhase, setLoadingPhase] = useState("Initializing...");

  // ─── Queries ───
  const { data: resumes, isLoading: resumesLoading } = useResumesList();
  const selectedResumeId = userSelectedResumeId || (resumes?.length ? resumes[0]._id : null);
  const { data: resumeData } = useResume(selectedResumeId);
  const resume = resumeData?.resume;
  const versions = useMemo(() => resumeData?.versions || [], [resumeData?.versions]);

  // Pick the current version
  const currentVersionId = useMemo(() => {
    if (!resume) return null;
    return (
      resume.currentVersionId?._id || resume.currentVersionId || versions[versions.length - 1]?._id
    );
  }, [resume, versions]);

  const historyQuery = useTailoringHistory(selectedResumeId);
  const tailoringQuery = useTailoring(activeTailoringId);
  const tailoring = tailoringQuery.data;

  // Load version data for PDF export
  const fullVersion = useFullVersion(selectedResumeId, currentVersionId);
  const version = fullVersion.data;

  // PDF props
  const pdfDocProps = useMemo(
    () => ({ user, version, tailoring, title: resume?.title }),
    [user, version, tailoring, resume?.title]
  );

  const pdfFileName = useMemo(() => {
    const base = (resume?.title || "resume")
      .replace(/[^a-z0-9\-_ ]/gi, "")
      .trim()
      .replace(/\s+/g, "_");
    const job = (tailoring?.jobTitle || "tailored")
      .replace(/[^a-z0-9\-_ ]/gi, "")
      .trim()
      .replace(/\s+/g, "_");
    const template = getResumeTemplate(selectedTemplate);
    const templateSuffix = (template?.name || "Classic")
      .replace(/[^a-z0-9\-_ ]/gi, "")
      .trim()
      .replace(/\s+/g, "_");
    return `${base}_${job}_${templateSuffix}.pdf`;
  }, [resume?.title, tailoring?.jobTitle, selectedTemplate]);

  // ─── Mutations ───
  const tailorMutation = useTailorResume();
  const deleteMutation = useDeleteTailoring();

  useEffect(() => {
    let interval;
    let resetTimer;
    if (tailorMutation.isPending) {
      resetTimer = setTimeout(() => {
        setTailoringProgress(0);
        setLoadingPhase("Analyzing Job Description...");
      }, 0);

      interval = setInterval(() => {
        setTailoringProgress((prev) => {
          if (prev < 35) {
            setLoadingPhase("Cross-referencing skills...");
            return prev + 1.2;
          } else if (prev < 70) {
            setLoadingPhase("Reframing experience...");
            return prev + 0.8;
          } else if (prev < 92) {
            setLoadingPhase("Calculating match score...");
            return prev + 0.5;
          } else if (prev < 98) {
            setLoadingPhase("Finalizing tailored resume...");
            return prev + 0.1;
          }
          return prev;
        });
      }, 150);
    } else if (tailorMutation.isSuccess) {
      resetTimer = setTimeout(() => {
        setTailoringProgress(100);
        setLoadingPhase("Tailoring complete!");
      }, 0);
    } else {
      resetTimer = setTimeout(() => {
        setTailoringProgress(0);
      }, 0);
    }
    return () => {
      clearTimeout(resetTimer);
      clearInterval(interval);
    };
  }, [tailorMutation.isPending, tailorMutation.isSuccess]);

  // ─── Handlers ───
  async function runTailor() {
    if (!currentVersionId || jobDescription.trim().length < 50) return;
    try {
      const res = await tailorMutation.mutateAsync({
        versionId: currentVersionId,
        jobDescription: jobDescription.trim(),
        jobTitle: jobTitle.trim() || undefined,
        companyName: companyName.trim() || undefined,
      });
      if (res?.tailoring?._id) {
        setActiveTailoringId(res.tailoring._id);
        setTab("keywords");
      }
    } catch {
      /* error shown via toast */
    }
  }

  function handleDeleteTailoring(tailoringId) {
    if (!confirm("Delete this tailoring result?")) return;
    deleteMutation.mutate({ tailoringId, resumeId: selectedResumeId });
    if (activeTailoringId === tailoringId) setActiveTailoringId(null);
  }

  function handleUploaded(newResume) {
    setUserSelectedResumeId(newResume._id);
    setActiveTailoringId(null);
    setIsUploading(false);
  }

  const canSubmit =
    !!currentVersionId &&
    jobDescription.trim().length >= 50 &&
    !tailorMutation.isPending;

  // ─── Render ───
  return (
    <div className="space-y-6">
      <PageHeader
        title="Resume Tailoring"
        description="Tailor your resume to match a specific job description with AI"
        actions={
          selectedResumeId && activeTailoringId ? (
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => setActiveTailoringId(null)}>
                <ArrowLeft size={14} /> Back to form
              </Button>
              {tailoring && version && (
                <PDFDownloadLink
                  document={
                    <TailoredResumeDocument
                      {...pdfDocProps}
                      templateId={selectedTemplate}
                    />
                  }
                  fileName={pdfFileName}
                >
                  {({ loading }) => (
                    <Button variant="accent" size="md" disabled={loading}>
                      {loading ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          Preparing…
                        </>
                      ) : (
                        <>
                          <Download size={14} /> Download PDF
                        </>
                      )}
                    </Button>
                  )}
                </PDFDownloadLink>
              )}
            </div>
          ) : null
        }
      />

      {/* ─── Resume Selector ─── */}
      {resumesLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Skeleton className="h-[72px] rounded-2xl" />
          <Skeleton className="h-[72px] rounded-2xl" />
          <Skeleton className="h-[72px] rounded-2xl" />
        </div>
      )}

      {!resumesLoading && (resumes?.length === 0 || isUploading) && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Upload a resume</CardTitle>
                <CardDescription className="mt-1">
                  Upload a new resume to tailor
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

      {!resumesLoading && resumes?.length > 0 && !isUploading && (
        <>
          {/* ─── Resume pills ─── */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Select a resume</CardTitle>
                  <CardDescription className="mt-1">
                    Choose which resume you want to tailor
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => setIsUploading(true)}>
                  <Plus size={14} className="mr-1.5" /> Upload new
                </Button>
              </div>
            </CardHeader>
            <div className="flex flex-wrap gap-2">
              {resumes.map((r) => (
                <button
                  key={r._id}
                  onClick={() => {
                    setUserSelectedResumeId(r._id);
                    setActiveTailoringId(null);
                  }}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border transition-all text-left ${
                    selectedResumeId === r._id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)] shadow-card"
                      : "border-[var(--border)] text-[var(--ink-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                  }`}
                >
                  <div
                    className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                      selectedResumeId === r._id
                        ? "bg-[var(--accent-strong)] text-white"
                        : "bg-[var(--surface-2)] text-[var(--ink-muted)]"
                    }`}
                  >
                    <FileText size={14} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">
                      {r.title}
                    </div>
                    <div className="text-[11px] opacity-70">
                      V{r.latestVersionNumber || 1}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* ─── RESULTS VIEW ─── */}
          {activeTailoringId && tailoring && (
            <>
              {/* Score + Summary row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4">
                  <MatchGauge score={tailoring.matchScore} />
                </div>
                <div className="lg:col-span-5">
                  <Card className="h-full flex flex-col">
                    <CardHeader>
                      <div>
                        <CardTitle className="text-base">
                          Tailored Summary
                        </CardTitle>
                        <CardDescription className="mt-1">
                          AI-generated summary targeting this role
                        </CardDescription>
                      </div>
                      <Badge tone="accent">{tailoring.model}</Badge>
                    </CardHeader>
                    <p className="text-sm text-[var(--ink)] leading-relaxed flex-1">
                      {tailoring.tailoredSummary}
                    </p>
                  </Card>
                </div>
                <div className="lg:col-span-3">
                  <Card className="h-full flex flex-col">
                    <CardHeader>
                      <div>
                        <CardTitle className="text-base">
                          Recommendation
                        </CardTitle>
                        <CardDescription className="mt-1">
                          Overall advice
                        </CardDescription>
                      </div>
                    </CardHeader>
                    <p className="text-sm text-[var(--ink)] leading-relaxed flex-1">
                      {tailoring.recommendation}
                    </p>
                  </Card>
                </div>
              </div>

              {/* Tabs */}
              <Tabs value={tab} onValueChange={setTab}>
                <TabsList>
                  <TabsTrigger value="keywords">Keywords</TabsTrigger>
                  <TabsTrigger value="skills">Skills</TabsTrigger>
                  <TabsTrigger value="experience">Experience</TabsTrigger>
                  <TabsTrigger value="projects">Projects</TabsTrigger>
                  <TabsTrigger value="resume">Tailored Resume</TabsTrigger>
                </TabsList>

                <div className="mt-5">
                  <TabsContent value="keywords">
                    <KeywordChips
                      present={tailoring.keywordsMatched}
                      missing={tailoring.keywordsMissing}
                    />
                  </TabsContent>

                  <TabsContent value="skills">
                    <TailoredSkills skills={tailoring.tailoredSkills} />
                  </TabsContent>

                  <TabsContent value="experience">
                    <TailoredBullets
                      items={tailoring.tailoredExperience}
                      title="Tailored Experience"
                      description="Experience bullets rewritten to align with the JD"
                    />
                    {!tailoring.tailoredExperience?.length && (
                      <EmptyState
                        icon={Sparkles}
                        title="No experience rewrites"
                        description="The AI found all experience bullets already well-aligned with this JD."
                      />
                    )}
                  </TabsContent>

                  <TabsContent value="projects">
                    <TailoredBullets
                      items={tailoring.tailoredProjects}
                      title="Tailored Projects"
                      description="Project descriptions rewritten to match the JD"
                    />
                    {!tailoring.tailoredProjects?.length && (
                      <EmptyState
                        icon={Sparkles}
                        title="No project rewrites"
                        description="The AI found all project descriptions already well-aligned with this JD."
                      />
                    )}
                  </TabsContent>

                  <TabsContent value="resume">
                    {version ? (
                      <TailoredResumePreview
                        user={user}
                        version={version}
                        tailoring={tailoring}
                        pdfDocProps={pdfDocProps}
                        pdfFileName={pdfFileName}
                        selectedTemplate={selectedTemplate}
                        onSelectTemplate={setSelectedTemplate}
                      />
                    ) : (
                      <EmptyState
                        icon={FileText}
                        title="Loading resume data…"
                        description="Fetching resume sections for preview."
                      />
                    )}
                  </TabsContent>
                </div>
              </Tabs>
            </>
          )}

          {/* ─── Loading result ─── */}
          {activeTailoringId && tailoringQuery.isLoading && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Skeleton className="h-[280px] rounded-3xl" />
              <Skeleton className="h-[280px] rounded-3xl lg:col-span-2" />
            </div>
          )}

          {/* ─── FORM VIEW (when no active result) ─── */}
          {!activeTailoringId && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* JD Input */}
              <div className="lg:col-span-7">
                <Card>
                  <CardHeader>
                    <div>
                      <CardTitle className="text-base">
                        Job Description
                      </CardTitle>
                      <CardDescription className="mt-1">
                        Paste the full job description to tailor your resume against
                      </CardDescription>
                    </div>
                  </CardHeader>

                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="relative">
                        <Briefcase
                          size={14}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
                        />
                        <Input
                          placeholder="Job title (e.g. Frontend Engineer)"
                          value={jobTitle}
                          onChange={(e) => setJobTitle(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      <div className="relative">
                        <Building2
                          size={14}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
                        />
                        <Input
                          placeholder="Company name (optional)"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <textarea
                      id="jd-textarea"
                      rows={12}
                      placeholder="Paste the full job description here (min 50 characters)…"
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] outline-none transition-colors focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/15 resize-y min-h-[200px]"
                    />

                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[var(--ink-muted)] tabular-nums">
                          {jobDescription.length} / 15,000 characters
                        </span>
                        {!tailorMutation.isPending && (
                          <Button
                            variant="accent"
                            size="lg"
                            onClick={runTailor}
                            disabled={!canSubmit}
                          >
                            <Target size={14} /> Tailor Resume
                          </Button>
                        )}
                      </div>

                      {tailorMutation.isPending && (
                        <div className="w-full bg-[var(--surface-2)] rounded-full h-8 overflow-hidden relative border border-[var(--border)]">
                          <div
                            className="bg-gradient-to-r from-[var(--accent)] to-[var(--accent-strong)] h-full transition-all duration-150 ease-linear"
                            style={{ width: `${Math.round(tailoringProgress)}%` }}
                          />
                          <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-[var(--ink)] drop-shadow-sm px-3">
                            {Math.round(tailoringProgress)}% — {loadingPhase}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {tailorMutation.error && (
                    <div className="mt-4 text-xs text-[var(--danger)] bg-[#F8E3E0] rounded-xl px-3 py-2">
                      {tailorMutation.error.message}
                    </div>
                  )}
                </Card>
              </div>

              {/* History sidebar */}
              <div className="lg:col-span-5">
                <TailoringHistoryList
                  tailorings={historyQuery.data || []}
                  isLoading={historyQuery.isLoading}
                  onSelect={setActiveTailoringId}
                  onDelete={handleDeleteTailoring}
                  isDeleting={deleteMutation.isPending}
                />

                {!historyQuery.isLoading &&
                  !historyQuery.data?.length &&
                  selectedResumeId && (
                    <EmptyState
                      icon={Target}
                      title="No tailoring history"
                      description="Paste a job description and hit Tailor to get your first result."
                    />
                  )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
