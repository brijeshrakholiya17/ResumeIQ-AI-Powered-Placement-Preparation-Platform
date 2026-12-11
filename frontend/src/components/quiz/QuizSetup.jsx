import {
  BrainCircuit, ChevronRight, CheckCircle2, Target, Zap, BookOpen,
  TrendingUp, Play, Briefcase, Loader2, BarChart3
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn, relativeTime } from "@/lib/utils";

function DifficultyCard({ selected, onClick, icon: Icon, title, description, badge, color }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col gap-3 p-4 rounded-2xl border text-left transition-all duration-200",
        selected
          ? color === "warning"
            ? "border-[var(--warning)] bg-amber-50 dark:bg-amber-900/10"
            : "border-[var(--accent)] bg-[var(--accent-soft)]"
          : "border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent)]/40"
      )}
    >
      <div
        className={cn(
          "h-10 w-10 rounded-xl flex items-center justify-center",
          selected
            ? color === "warning"
              ? "bg-amber-500 text-white"
              : "bg-[var(--accent)] text-white"
            : "bg-[var(--surface)] text-[var(--ink-muted)]"
        )}
      >
        <Icon size={18} />
      </div>
      <div>
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed">{description}</div>
      </div>
      <span
        className={cn(
          "self-start text-[10px] font-medium px-2 py-0.5 rounded-full",
          color === "warning"
            ? "bg-amber-100 text-amber-700"
            : "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
        )}
      >
        {badge}
      </span>
    </button>
  );
}

export function QuizSetup({
  resumes = [],
  resumesLoading = false,
  selectedResume,
  setSelectedResume,
  difficulty,
  setDifficulty,
  onStart,
  isGenerating = false,
  history = [],
  roleData,
  roleLoading = false,
  onReviewPastQuiz,
  reviewLoadingId,
  onViewAllHistory,
}) {
  const role = roleData?.role;

  return (
    <div className="space-y-6">
      {/* Resume selector + difficulty */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Resume selector */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="text-base">Select Resume</CardTitle>
                <CardDescription className="mt-1">Choose which resume to generate your quiz from</CardDescription>
              </div>
            </CardHeader>
            {resumesLoading ? (
              <div className="space-y-2">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-14 rounded-xl" />
                ))}
              </div>
            ) : resumes.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No resumes yet"
                description="Upload a resume first to generate a quiz."
              />
            ) : (
              <div className="space-y-2">
                {resumes.map((r) => (
                  <button
                    key={r._id}
                    onClick={() => setSelectedResume(r._id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all duration-200 text-left",
                      selectedResume === r._id
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                        : "border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent)]/50 hover:bg-[var(--surface)]"
                    )}
                  >
                    <div
                      className={cn(
                        "h-9 w-9 rounded-xl flex items-center justify-center shrink-0",
                        selectedResume === r._id
                          ? "bg-[var(--accent)] text-white"
                          : "bg-[var(--surface)] text-[var(--ink-muted)]"
                      )}
                    >
                      <BookOpen size={15} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{r.title}</div>
                      <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                        {r.analysesCount ?? 0} analyses
                      </div>
                    </div>
                    {selectedResume === r._id && (
                      <CheckCircle2 size={16} className="text-[var(--accent)] shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </Card>

          {/* Target Role preview based on resume analysis */}
          {selectedResume && (
            roleLoading ? (
              <Card className="!p-4 border-[var(--accent)]/30 bg-[var(--surface-2)]">
                <div className="flex items-center gap-3">
                  <Loader2 size={18} className="text-[var(--accent)] animate-spin shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-[var(--ink)]">Analyzing resume for target role…</div>
                    <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                      Checking existing analysis or running automated analysis to detect the professional role.
                    </div>
                  </div>
                </div>
              </Card>
            ) : role ? (
              <Card className="!p-4 border-[var(--accent)]/40 bg-[var(--accent-soft)]">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg bg-[var(--accent)] text-white flex items-center justify-center shrink-0">
                        <Briefcase size={14} />
                      </div>
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-strong)]">Quiz Focus Role</div>
                        <div className="text-sm font-bold text-[var(--ink)] leading-tight">{role}</div>
                      </div>
                    </div>
                    <Badge tone="accent" className="text-[10px]">
                      {roleData.wasJustAnalyzed ? "Freshly Analyzed" : "Resume Analyzed"}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed pt-1 border-t border-[var(--accent)]/20">
                    Questions will strictly test technical concepts, architecture, and practical challenges for this role. Personal resume trivia (college, languages spoken, etc.) is disabled.
                  </p>
                </div>
              </Card>
            ) : null
          )}

          {/* Difficulty selector */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="text-base">Difficulty</CardTitle>
                <CardDescription className="mt-1">How challenging should the questions be?</CardDescription>
              </div>
            </CardHeader>
            <div className="grid grid-cols-2 gap-3">
              <DifficultyCard
                selected={difficulty === "normal"}
                onClick={() => setDifficulty("normal")}
                icon={Target}
                title="Normal"
                description="Core concepts, standard patterns, and practical problem solving for this role."
                badge="10 questions"
                color="accent"
              />
              <DifficultyCard
                selected={difficulty === "hard"}
                onClick={() => setDifficulty("hard")}
                icon={Zap}
                title="Hard"
                description="Architecture trade-offs, concurrency, and deep engineering judgment."
                badge="10 questions"
                color="warning"
              />
            </div>
          </Card>

          <Button
            variant="accent"
            size="lg"
            className="w-full"
            disabled={!selectedResume || roleLoading || isGenerating}
            onClick={onStart}
          >
            {roleLoading || isGenerating ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                {roleLoading ? "Analyzing Resume…" : "Generating Quiz…"}
              </>
            ) : (
              <>
                <Play size={16} />
                Start {difficulty === "hard" ? "Hard" : "Normal"} Quiz {role ? `(${role})` : ""}
              </>
            )}
          </Button>
        </div>

        {/* Right: info + history */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <BrainCircuit size={16} className="text-[var(--accent)]" />
                  How it works
                </CardTitle>
              </div>
            </CardHeader>
            <div className="space-y-3 text-sm text-[var(--ink-muted)]">
              {[
                { icon: BookOpen, text: "AI reads your resume and crafts 10 questions" },
                { icon: Target, text: "Answer at your own pace — no timer pressure" },
                { icon: BarChart3, text: "Get a topic-by-topic breakdown of your performance" },
                { icon: TrendingUp, text: "Practice weak topics with focused follow-up quizzes" },
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className="h-6 w-6 rounded-lg bg-[var(--accent-soft)] flex items-center justify-center shrink-0 mt-0.5">
                    <step.icon size={12} className="text-[var(--accent-strong)]" />
                  </div>
                  <span>{step.text}</span>
                </div>
              ))}
            </div>
          </Card>

          {history.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Recent Quizzes</CardTitle>
                  <span className="text-xs text-[var(--ink-muted)] font-normal">{history.length} total</span>
                </div>
              </CardHeader>
              <div className="space-y-1.5">
                {history.slice(0, 4).map((h) => {
                  const pct = Math.round((h.score / h.totalQuestions) * 100);
                  const isReviewing = reviewLoadingId === h._id;
                  return (
                    <button
                      key={h._id}
                      onClick={() => onReviewPastQuiz?.(h._id)}
                      disabled={isReviewing}
                      className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--surface-2)] transition text-left group"
                    >
                      <div
                        className={cn(
                          "h-8 w-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0",
                          pct >= 80
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : pct >= 50
                              ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                              : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                        )}
                      >
                        {pct}%
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium truncate group-hover:text-[var(--accent)] transition-colors">
                          {h.resumeTitle}
                        </div>
                        <div className="text-[10px] text-[var(--ink-muted)] capitalize">
                          {h.difficulty} · {h.score}/{h.totalQuestions} · {relativeTime(h.completedAt || h.createdAt)}
                        </div>
                      </div>
                      <ChevronRight size={13} className="text-[var(--ink-muted)] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </button>
                  );
                })}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-xs text-[var(--accent)] hover:text-[var(--accent-strong)] justify-between mt-2 pt-2 border-t border-[var(--border)]"
                onClick={onViewAllHistory}
              >
                <span>View all {history.length} past quizzes</span>
                <ChevronRight size={13} />
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default QuizSetup;
