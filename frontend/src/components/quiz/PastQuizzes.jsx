import { useState, useMemo } from "react";
import {
  History as HistoryIcon, Search, Trophy, TrendingUp,
  Award, Zap, RotateCcw, BookOpen, ChevronRight, Clock, Briefcase, Play, Target
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn, relativeTime } from "@/lib/utils";

export function PastQuizzes({
  history = [],
  isLoading = false,
  onReview,
  reviewLoadingId,
  onRetake,
  onStartNew,
}) {
  const [filterDifficulty, setFilterDifficulty] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const stats = useMemo(() => {
    if (!history || history.length === 0) {
      return { total: 0, avgPct: 0, bestPct: 0, hardCount: 0 };
    }
    const total = history.length;
    let sumScore = 0;
    let sumQuestions = 0;
    let maxPct = 0;
    let hard = 0;

    for (const h of history) {
      const qCount = h.totalQuestions || 10;
      sumScore += h.score || 0;
      sumQuestions += qCount;
      const pct = Math.round(((h.score || 0) / qCount) * 100);
      if (pct > maxPct) maxPct = pct;
      if (h.difficulty === "hard") hard += 1;
    }

    const avgPct = sumQuestions > 0 ? Math.round((sumScore / sumQuestions) * 100) : 0;
    return { total, avgPct, bestPct: maxPct, hardCount: hard };
  }, [history]);

  const filteredHistory = useMemo(() => {
    return history.filter((h) => {
      if (filterDifficulty !== "all" && h.difficulty !== filterDifficulty) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = (h.resumeTitle || "").toLowerCase().includes(q);
        const matchTopic = (h.focusTopic || "").toLowerCase().includes(q);
        if (!matchTitle && !matchTopic) return false;
      }
      return true;
    });
  }, [history, filterDifficulty, searchQuery]);

  const normalCount = useMemo(() => history.filter((h) => h.difficulty === "normal").length, [history]);
  const hardCount = useMemo(() => history.filter((h) => h.difficulty === "hard").length, [history]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <Card className="py-12">
        <EmptyState
          icon={HistoryIcon}
          title="No completed quizzes yet"
          description="Test your skills and resume knowledge with an AI quiz. Your results, score breakdown, and improvement feedback will appear here."
          action={
            <Button variant="accent" onClick={onStartNew} className="mt-2">
              <Play size={15} />
              Take Your First Quiz
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="!p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
              <Trophy size={18} className="text-[var(--accent-strong)]" />
            </div>
            <div>
              <div className="text-2xl font-bold font-display">{stats.total}</div>
              <div className="text-xs text-[var(--ink-muted)]">Quizzes Taken</div>
            </div>
          </div>
        </Card>

        <Card className="!p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-green-500/10 flex items-center justify-center shrink-0">
              <TrendingUp size={18} className="text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold font-display">{stats.avgPct}%</div>
              <div className="text-xs text-[var(--ink-muted)]">Average Score</div>
            </div>
          </div>
        </Card>

        <Card className="!p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
              <Award size={18} className="text-amber-500" />
            </div>
            <div>
              <div className="text-2xl font-bold font-display">{stats.bestPct}%</div>
              <div className="text-xs text-[var(--ink-muted)]">Best Score</div>
            </div>
          </div>
        </Card>

        <Card className="!p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center shrink-0">
              <Zap size={18} className="text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold font-display">{stats.hardCount}</div>
              <div className="text-xs text-[var(--ink-muted)]">Hard Quizzes</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--surface)] border border-[var(--border)] p-2.5 rounded-2xl shadow-card">
        {/* Difficulty Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {[
            { key: "all", label: "All", count: history.length },
            { key: "normal", label: "Normal", count: normalCount },
            { key: "hard", label: "Hard", count: hardCount },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilterDifficulty(tab.key)}
              className={cn(
                "h-8 px-3 text-xs font-medium rounded-xl transition-all whitespace-nowrap inline-flex items-center gap-1.5",
                filterDifficulty === tab.key
                  ? "bg-[var(--accent)] text-white shadow-sm font-semibold"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-2)]"
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "text-[10px] px-1.5 py-0.5 rounded-full tabular",
                  filterDifficulty === tab.key ? "bg-white/25 text-white" : "bg-[var(--surface-2)] text-[var(--ink-muted)]"
                )}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 sm:max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="text"
            placeholder="Search by resume or topic…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-8 pl-8 pr-3 text-xs rounded-xl bg-[var(--surface-2)] border border-transparent focus:border-[var(--accent)] focus:bg-[var(--surface)] text-[var(--ink)] outline-none transition-all placeholder:text-[var(--ink-muted)]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] text-xs"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Quizzes List */}
      {filteredHistory.length === 0 ? (
        <Card className="py-12">
          <EmptyState
            icon={Search}
            title="No quizzes match your filter"
            description="Try clearing your search or switching to another difficulty."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilterDifficulty("all");
                  setSearchQuery("");
                }}
                className="mt-2"
              >
                Reset Filters
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredHistory.map((h) => {
            const pct = Math.round(((h.score || 0) / (h.totalQuestions || 10)) * 100);
            const isPassing = pct >= 70;
            const isMedium = pct >= 50 && pct < 70;
            const isReviewing = reviewLoadingId === h._id;

            return (
              <Card
                key={h._id}
                className="group hover:border-[var(--accent)]/50 transition-all duration-200 !p-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {/* Left: Score + Info */}
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    {/* Score Badge */}
                    <div
                      className={cn(
                        "h-12 w-12 rounded-2xl flex flex-col items-center justify-center font-bold shrink-0 transition-transform group-hover:scale-105",
                        isPassing
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800"
                          : isMedium
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800"
                            : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800"
                      )}
                    >
                      <span className="text-sm font-display leading-none">{pct}%</span>
                      <span className="text-[10px] font-normal opacity-85 mt-0.5">{h.score}/{h.totalQuestions}</span>
                    </div>

                    {/* Metadata */}
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-[var(--ink)] truncate max-w-md">
                          {h.resumeTitle || "Resume Quiz"}
                        </span>
                        {h.role && (
                          <Badge tone="accent" className="flex items-center gap-1 text-[11px]">
                            <Briefcase size={11} />
                            {h.role}
                          </Badge>
                        )}
                        <Badge tone={h.difficulty === "hard" ? "warning" : "neutral"}>
                          {h.difficulty === "hard" ? "Hard" : "Normal"}
                        </Badge>
                        {h.focusTopic && (
                          <Badge tone="neutral" className="flex items-center gap-1">
                            <Target size={10} />
                            {h.focusTopic}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} />
                          {relativeTime(h.completedAt || h.createdAt)}
                        </span>
                        <span>•</span>
                        <span>
                          {new Date(h.completedAt || h.createdAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onRetake(h)}
                      title="Retake quiz with this resume"
                      className="text-xs"
                    >
                      <RotateCcw size={12} />
                      <span className="hidden sm:inline">Retake</span>
                    </Button>
                    <Button
                      variant="accent"
                      size="sm"
                      onClick={() => onReview(h._id)}
                      disabled={isReviewing}
                      className="text-xs min-w-[110px]"
                    >
                      {isReviewing ? (
                        <span>Loading…</span>
                      ) : (
                        <>
                          <BookOpen size={12} />
                          <span>Review Quiz</span>
                          <ChevronRight size={12} />
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default PastQuizzes;
