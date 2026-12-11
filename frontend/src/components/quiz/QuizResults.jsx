import { useState } from "react";
import {
  ChevronLeft, ChevronRight, RotateCcw, CheckCircle2, XCircle,
  Clock, Sparkles, AlertCircle, Target, BookOpen
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn, relativeTime } from "@/lib/utils";

function QAReview({ quiz }) {
  const [open, setOpen] = useState(false);

  return (
    <Card>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between text-left"
      >
        <CardTitle className="text-base flex items-center gap-2">
          <BookOpen size={15} className="text-[var(--accent)]" />
          Review All Questions
        </CardTitle>
        <ChevronRight
          size={16}
          className={cn("text-[var(--ink-muted)] transition-transform duration-200", open && "rotate-90")}
        />
      </button>

      {open && (
        <div className="mt-5 space-y-5 border-t border-[var(--border)] pt-5">
          {quiz.questions.map((q, qi) => {
            const answer = quiz.answers?.find((a) => a.questionIndex === qi);
            const isCorrect = answer?.isCorrect;
            const selectedIndex = answer?.selectedIndex;

            return (
              <div key={qi} className="space-y-3">
                <div className="flex items-start gap-2">
                  <span
                    className={cn(
                      "h-6 w-6 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                      isCorrect ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    )}
                  >
                    {isCorrect ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                  </span>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{q.text}</div>
                    <div className="text-xs text-[var(--ink-muted)] mt-0.5">{q.topic}</div>
                  </div>
                </div>

                <div className="ml-8 space-y-1.5">
                  {q.options.map((opt, oi) => {
                    const isCorrectOption = oi === q.correctIndex;
                    const isSelectedWrong = oi === selectedIndex && !isCorrect;
                    return (
                      <div
                        key={oi}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-xl text-xs",
                          isCorrectOption
                            ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                            : isSelectedWrong
                              ? "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400"
                              : "text-[var(--ink-muted)]"
                        )}
                      >
                        <span className="font-bold">{String.fromCharCode(65 + oi)}.</span>
                        <span>{opt.text}</span>
                        {isCorrectOption && <CheckCircle2 size={11} className="ml-auto" />}
                        {isSelectedWrong && <XCircle size={11} className="ml-auto" />}
                      </div>
                    );
                  })}
                  {q.explanation && (
                    <div className="flex items-start gap-2 px-3 py-2 rounded-xl bg-[var(--accent-soft)] text-xs text-[var(--accent-strong)] mt-1">
                      <Sparkles size={11} className="shrink-0 mt-0.5" />
                      <span>{q.explanation}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

export function QuizResults({
  quiz,
  onRetry,
  onBack,
  returnTo = "quiz",
  onPracticeWeakTopic,
  isPracticeLoading = false,
}) {
  const score = quiz.score;
  const total = quiz.totalQuestions;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const feedback = quiz.aiFeedback;

  const weakTopics = feedback?.topicBreakdown?.filter((t) => t.needsImprovement) || [];

  const grade =
    pct >= 90
      ? { label: "Excellent!", tone: "success", color: "text-green-600" }
      : pct >= 70
        ? { label: "Good Job!", tone: "success", color: "text-[var(--accent-strong)]" }
        : pct >= 50
          ? { label: "Keep Going", tone: "warning", color: "text-[var(--warning)]" }
          : { label: "Needs Work", tone: "danger", color: "text-[var(--danger)]" };

  // Circumference for SVG ring
  const radius = 52;
  const circ = 2 * Math.PI * radius;
  const dash = (pct / 100) * circ;

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="text-[var(--ink-muted)] hover:text-[var(--ink)] gap-1.5 -ml-2"
        >
          <ChevronLeft size={15} />
          {returnTo === "history" ? "Back to Past Quizzes" : "Back to Quiz Setup"}
        </Button>
        <span className="text-xs text-[var(--ink-muted)] inline-flex items-center gap-1.5">
          <Clock size={12} />
          Completed {quiz.completedAt ? relativeTime(quiz.completedAt) : "recently"}
        </span>
      </div>

      {/* Score hero */}
      <Card className="overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center gap-8 py-4">
          {/* SVG Score Ring */}
          <div className="relative shrink-0">
            <svg width="140" height="140" className="-rotate-90">
              <circle cx="70" cy="70" r={radius} fill="none" stroke="var(--surface-2)" strokeWidth="10" />
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={pct >= 70 ? "var(--accent)" : pct >= 50 ? "var(--warning)" : "var(--danger)"}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${dash} ${circ}`}
                style={{ transition: "stroke-dasharray 1s ease-out" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-3xl font-bold tabular">{pct}%</span>
              <span className="text-xs text-[var(--ink-muted)]">{score}/{total}</span>
            </div>
          </div>

          <div className="flex-1 space-y-3 text-center sm:text-left">
            <div>
              <div className={cn("font-display text-2xl font-semibold", grade.color)}>{grade.label}</div>
              <div className="text-[var(--ink-muted)] text-sm mt-1">
                {quiz.role && <span className="font-semibold text-[var(--ink)]">{quiz.role} · </span>}
                {quiz.focusTopic ? `Focused on: ${quiz.focusTopic}` : `${quiz.difficulty === "hard" ? "Hard" : "Normal"} difficulty · ${quiz.resumeTitle}`}
              </div>
            </div>

            {feedback?.summary && (
              <p className="text-sm text-[var(--ink)] leading-relaxed bg-[var(--surface-2)] rounded-2xl px-4 py-3">
                {feedback.summary}
              </p>
            )}

            <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
              <Button variant="secondary" size="sm" onClick={onBack}>
                <ChevronLeft size={13} />
                {returnTo === "history" ? "Back to Past Quizzes" : "Back to Setup"}
              </Button>
              <Button variant="outline" size="sm" onClick={onRetry}>
                <RotateCcw size={13} />
                New Quiz
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Strengths + Improvements */}
      {(feedback?.strengths?.length > 0 || feedback?.improvements?.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {feedback.strengths?.length > 0 && (
            <Card>
              <CardHeader>
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-[var(--success)]" />
                    Strengths
                  </CardTitle>
                </div>
              </CardHeader>
              <ul className="space-y-2">
                {feedback.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="h-5 w-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 size={11} className="text-green-600" />
                    </span>
                    {s}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {feedback.improvements?.length > 0 && (
            <Card>
              <CardHeader>
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertCircle size={15} className="text-[var(--warning)]" />
                    Areas to Improve
                  </CardTitle>
                </div>
              </CardHeader>
              <ul className="space-y-2">
                {feedback.improvements.map((imp, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="h-5 w-5 rounded-full bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center shrink-0 mt-0.5">
                      <AlertCircle size={11} className="text-amber-600" />
                    </span>
                    {imp}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      {/* Per-topic breakdown */}
      {feedback?.topicBreakdown?.length > 0 && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="text-base">Topic Breakdown</CardTitle>
              <CardDescription className="mt-1">Your performance across different areas</CardDescription>
            </div>
          </CardHeader>
          <div className="space-y-3">
            {feedback.topicBreakdown.map((t, i) => {
              const topicPct = t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0;
              return (
                <div key={i} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{t.topic}</span>
                      {t.needsImprovement && <Badge tone="warning">Needs practice</Badge>}
                    </div>
                    <span className="tabular font-medium text-[var(--ink-muted)]">{t.correct}/{t.total}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--surface-2)] overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-700",
                        topicPct >= 70
                          ? "bg-[var(--success)]"
                          : topicPct >= 50
                            ? "bg-[var(--warning)]"
                            : "bg-[var(--danger)]"
                      )}
                      style={{ width: `${topicPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Q&A Review */}
      <QAReview quiz={quiz} />

      {/* Practice weak topics */}
      {weakTopics.length > 0 && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Target size={15} className="text-[var(--accent)]" />
                Practice Weak Topics
              </CardTitle>
              <CardDescription className="mt-1">
                Generate a focused quiz on areas where you struggled
              </CardDescription>
            </div>
          </CardHeader>
          <div className="flex flex-wrap gap-2">
            {weakTopics.map((t, i) => (
              <Button
                key={i}
                variant="soft"
                size="sm"
                disabled={isPracticeLoading}
                onClick={() => onPracticeWeakTopic?.(t.topic)}
              >
                <Target size={12} />
                Practice: {t.topic}
              </Button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

export default QuizResults;
