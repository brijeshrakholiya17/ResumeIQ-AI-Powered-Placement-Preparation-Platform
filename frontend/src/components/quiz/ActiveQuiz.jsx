import { Briefcase, CheckCircle2, ChevronLeft, ChevronRight, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function ActiveQuiz({
  quiz,
  currentQ = 0,
  answers = {},
  answeredCount = 0,
  totalQ = 0,
  onAnswer,
  onNext,
  onPrev,
  onSubmit,
  onJumpTo,
}) {
  const question = quiz?.questions?.[currentQ];
  if (!question) return null;

  const selectedAnswer = answers[currentQ];
  const hasAnswered = selectedAnswer !== undefined;
  const isLast = currentQ === totalQ - 1;
  const allAnswered = answeredCount === totalQ;
  const progress = totalQ > 0 ? ((currentQ + 1) / totalQ) * 100 : 0;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header: progress */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--ink-muted)]">
            Question <span className="font-semibold text-[var(--ink)]">{currentQ + 1}</span> of {totalQ}
          </span>
          <div className="flex items-center gap-2">
            {quiz.role && (
              <Badge tone="accent" className="flex items-center gap-1">
                <Briefcase size={11} />
                {quiz.role}
              </Badge>
            )}
            <Badge tone="neutral">{quiz.difficulty === "hard" ? "Hard" : "Normal"}</Badge>
            <span className="text-xs text-[var(--ink-muted)]">{answeredCount}/{totalQ} answered</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-2 rounded-full bg-[var(--surface-2)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Question dots — click to jump */}
        <div className="flex gap-1.5 flex-wrap">
          {quiz.questions.map((_, i) => (
            <button
              key={i}
              type="button"
              title={`Go to question ${i + 1}${answers[i] !== undefined ? " (answered)" : " (unanswered)"}`}
              onClick={() => onJumpTo?.(i)}
              className={cn(
                "h-2 rounded-full transition-all duration-200 cursor-pointer hover:opacity-80",
                i === currentQ
                  ? "bg-[var(--accent)] w-5"
                  : answers[i] !== undefined
                    ? "bg-[var(--accent)]/50 w-2"
                    : "bg-[var(--border)] w-2"
              )}
            />
          ))}
        </div>
      </div>

      {/* Question card */}
      <Card key={currentQ} className="transition-all duration-300">
        <div className="space-y-5">
          {/* Topic badge */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)]">
              {question.topic}
            </span>
          </div>

          {/* Question text */}
          <h2 className="font-display text-lg font-semibold leading-snug">
            {question.text}
          </h2>

          {/* Options */}
          <div className="space-y-2.5">
            {question.options.map((opt, i) => {
              const isSelected = selectedAnswer === i;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => onAnswer?.(currentQ, i)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border text-left text-sm transition-all duration-200",
                    "hover:border-[var(--accent)]/50 hover:bg-[var(--surface-2)] active:scale-[0.99]",
                    isSelected
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)] shadow-sm"
                      : "border-[var(--border)] bg-[var(--surface-2)]"
                  )}
                >
                  <span
                    className={cn(
                      "h-7 w-7 rounded-xl border text-xs font-bold flex items-center justify-center shrink-0 transition-all",
                      isSelected
                        ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                        : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)]"
                    )}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="flex-1">{opt.text}</span>
                  {isSelected && <CheckCircle2 size={16} className="text-[var(--accent)] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="outline"
          size="md"
          disabled={currentQ === 0}
          onClick={onPrev}
        >
          <ChevronLeft size={16} />
          Previous
        </Button>

        <div className="flex gap-3">
          {!isLast && (
            <Button
              variant={hasAnswered ? "accent" : "outline"}
              size="md"
              onClick={onNext}
            >
              Next
              <ChevronRight size={16} />
            </Button>
          )}
          {/* Always show Submit when all answered, or on last question */}
          {(isLast || allAnswered) && (
            <Button
              variant="accent"
              size="md"
              disabled={!allAnswered}
              onClick={onSubmit}
              className="min-w-[140px]"
            >
              <Trophy size={16} />
              {allAnswered ? "Submit Quiz" : `Answer ${totalQ - answeredCount} more`}
            </Button>
          )}
        </div>
      </div>

      {!allAnswered && (
        <p className="text-center text-xs text-[var(--ink-muted)]">
          Answer all {totalQ} questions to submit
        </p>
      )}
    </div>
  );
}

export default ActiveQuiz;
