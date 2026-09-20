import { useState, useCallback, useEffect, useRef } from "react";
import {
  BrainCircuit, ChevronRight, RotateCcw, CheckCircle2, XCircle,
  Trophy, Target, Zap, BookOpen, Clock, BarChart3, Sparkles,
  ChevronLeft, AlertCircle, TrendingUp, Play
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useResumesList } from "@/hooks/useResumes";
import { useGenerateQuiz, useSubmitQuiz, useQuizHistory } from "@/hooks/useQuiz";
import { cn } from "@/lib/utils";

// ─── Phase constants ─────────────────────────────────────────────────────────
const PHASE = { SETUP: "setup", LOADING: "loading", QUIZ: "quiz", SUBMITTING: "submitting", RESULTS: "results" };

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Quiz() {
  const [phase, setPhase] = useState(PHASE.SETUP);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});   // { questionIndex: selectedIndex }
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedResume, setSelectedResume] = useState("");
  const [difficulty, setDifficulty] = useState("normal");
  const [completedQuiz, setCompletedQuiz] = useState(null);
  const [focusTopic, setFocusTopic] = useState(null);

  const { data: resumes = [], isLoading: resumesLoading } = useResumesList();

  const generateMutation = useGenerateQuiz({
    onSuccess: (data) => {
      setQuiz(data);
      setAnswers({});
      setCurrentQ(0);
      setPhase(PHASE.QUIZ);
    },
    onError: () => setPhase(PHASE.SETUP),
  });

  const submitMutation = useSubmitQuiz({
    onSuccess: (data) => {
      setCompletedQuiz(data);
      setPhase(PHASE.RESULTS);
    },
    onError: () => setPhase(PHASE.QUIZ),
  });

  function handleGenerate(topic = null) {
    if (!selectedResume) return;
    setFocusTopic(topic);
    setPhase(PHASE.LOADING);
    generateMutation.mutate({ resumeId: selectedResume, difficulty, focusTopic: topic });
  }

  function handleAnswer(questionIndex, selectedIndex) {
    setAnswers((prev) => ({ ...prev, [questionIndex]: selectedIndex }));
  }

  function handleNext() {
    if (currentQ < quiz.questions.length - 1) {
      setCurrentQ((q) => q + 1);
    }
  }

  function handlePrev() {
    if (currentQ > 0) setCurrentQ((q) => q - 1);
  }

  function handleSubmit() {
    const answersArray = Object.entries(answers).map(([qi, si]) => ({
      questionIndex: parseInt(qi),
      selectedIndex: si,
    }));
    setPhase(PHASE.SUBMITTING);
    submitMutation.mutate({ quizId: quiz._id, answers: answersArray });
  }

  function handleRetry() {
    setPhase(PHASE.SETUP);
    setQuiz(null);
    setAnswers({});
    setCurrentQ(0);
    setCompletedQuiz(null);
    setFocusTopic(null);
  }

  function handlePracticeWeakTopic(topic) {
    handleGenerate(topic);
  }

  const answeredCount = Object.keys(answers).length;
  const totalQ = quiz?.questions?.length || 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resume Quiz"
        description="Test your knowledge based on your own resume. Get personalized AI feedback."
      />

      {phase === PHASE.SETUP && (
        <SetupPhase
          resumes={resumes}
          resumesLoading={resumesLoading}
          selectedResume={selectedResume}
          setSelectedResume={setSelectedResume}
          difficulty={difficulty}
          setDifficulty={setDifficulty}
          onStart={() => handleGenerate(null)}
          isLoading={false}
        />
      )}

      {phase === PHASE.LOADING && (
        <LoadingPhase difficulty={difficulty} />
      )}

      {phase === PHASE.QUIZ && quiz && (
        <QuizPhase
          quiz={quiz}
          currentQ={currentQ}
          answers={answers}
          answeredCount={answeredCount}
          totalQ={totalQ}
          onAnswer={handleAnswer}
          onNext={handleNext}
          onPrev={handlePrev}
          onSubmit={handleSubmit}
        />
      )}

      {phase === PHASE.SUBMITTING && (
        <SubmittingPhase />
      )}

      {phase === PHASE.RESULTS && completedQuiz && (
        <ResultsPhase
          quiz={completedQuiz}
          onRetry={handleRetry}
          onPracticeWeakTopic={handlePracticeWeakTopic}
          isPracticeLoading={generateMutation.isPending}
          focusTopic={focusTopic}
        />
      )}
    </div>
  );
}

// ─── Setup Phase ──────────────────────────────────────────────────────────────
function SetupPhase({ resumes, resumesLoading, selectedResume, setSelectedResume, difficulty, setDifficulty, onStart }) {
  const { data: history = [] } = useQuizHistory();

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
                {[1, 2].map(i => <Skeleton key={i} className="h-14 rounded-xl" />)}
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
                    <div className={cn(
                      "h-9 w-9 rounded-xl flex items-center justify-center shrink-0",
                      selectedResume === r._id
                        ? "bg-[var(--accent)] text-white"
                        : "bg-[var(--surface)] text-[var(--ink-muted)]"
                    )}>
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
                description="Factual recall of skills, roles, and technologies from your resume."
                badge="10 questions"
                color="accent"
              />
              <DifficultyCard
                selected={difficulty === "hard"}
                onClick={() => setDifficulty("hard")}
                icon={Zap}
                title="Hard"
                description="Critical thinking and application of your experience."
                badge="10 questions"
                color="warning"
              />
            </div>
          </Card>

          <Button
            variant="accent"
            size="lg"
            className="w-full"
            disabled={!selectedResume}
            onClick={onStart}
          >
            <Play size={16} />
            Start Quiz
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
                <div>
                  <CardTitle className="text-base">Recent Quizzes</CardTitle>
                </div>
              </CardHeader>
              <div className="space-y-2">
                {history.slice(0, 4).map((h) => {
                  const pct = Math.round((h.score / h.totalQuestions) * 100);
                  return (
                    <div key={h._id} className="flex items-center gap-3">
                      <div className={cn(
                        "h-8 w-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0",
                        pct >= 80 ? "bg-green-100 text-green-700" : pct >= 50 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"
                      )}>
                        {pct}%
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium truncate">{h.resumeTitle}</div>
                        <div className="text-[10px] text-[var(--ink-muted)] capitalize">{h.difficulty} · {h.score}/{h.totalQuestions}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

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
      <div className={cn(
        "h-10 w-10 rounded-xl flex items-center justify-center",
        selected
          ? color === "warning" ? "bg-amber-500 text-white" : "bg-[var(--accent)] text-white"
          : "bg-[var(--surface)] text-[var(--ink-muted)]"
      )}>
        <Icon size={18} />
      </div>
      <div>
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed">{description}</div>
      </div>
      <span className={cn(
        "self-start text-[10px] font-medium px-2 py-0.5 rounded-full",
        color === "warning" ? "bg-amber-100 text-amber-700" : "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
      )}>
        {badge}
      </span>
    </button>
  );
}

// ─── Loading Phase ────────────────────────────────────────────────────────────
function LoadingPhase({ difficulty }) {
  const [dots, setDots] = useState(".");
  useEffect(() => {
    const t = setInterval(() => setDots(d => d.length >= 3 ? "." : d + "."), 500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-24 space-y-6">
      <div className="relative">
        <div className="h-20 w-20 rounded-full bg-[var(--accent-soft)] flex items-center justify-center">
          <BrainCircuit size={32} className="text-[var(--accent)]" />
        </div>
        <div className="absolute inset-0 rounded-full border-2 border-[var(--accent)]/30 animate-ping" />
      </div>
      <div className="text-center space-y-2">
        <div className="font-display text-xl font-semibold">Generating your quiz{dots}</div>
        <div className="text-sm text-[var(--ink-muted)]">
          AI is crafting {difficulty === "hard" ? "challenging" : "personalized"} questions from your resume
        </div>
      </div>
      <div className="w-48 h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
        <div className="h-full bg-[var(--accent)] rounded-full animate-pulse w-2/3" />
      </div>
    </div>
  );
}

// ─── Quiz Phase ───────────────────────────────────────────────────────────────
function QuizPhase({ quiz, currentQ, answers, answeredCount, totalQ, onAnswer, onNext, onPrev, onSubmit }) {
  const question = quiz.questions[currentQ];
  const selectedAnswer = answers[currentQ];
  const hasAnswered = selectedAnswer !== undefined;
  const isLast = currentQ === totalQ - 1;
  const allAnswered = answeredCount === totalQ;

  const progress = ((currentQ + 1) / totalQ) * 100;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header: progress */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--ink-muted)]">
            Question <span className="font-semibold text-[var(--ink)]">{currentQ + 1}</span> of {totalQ}
          </span>
          <div className="flex items-center gap-2">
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
        {/* Question dots */}
        <div className="flex gap-1.5 flex-wrap">
          {quiz.questions.map((_, i) => (
            <button
              key={i}
              onClick={() => {}}
              className={cn(
                "h-2 w-2 rounded-full transition-all duration-200",
                i === currentQ
                  ? "bg-[var(--accent)] w-5"
                  : answers[i] !== undefined
                    ? "bg-[var(--accent)]/50"
                    : "bg-[var(--border)]"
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
                  onClick={() => onAnswer(currentQ, i)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border text-left text-sm transition-all duration-200",
                    "hover:border-[var(--accent)]/50 hover:bg-[var(--surface-2)] active:scale-[0.99]",
                    isSelected
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)] shadow-sm"
                      : "border-[var(--border)] bg-[var(--surface-2)]"
                  )}
                >
                  <span className={cn(
                    "h-7 w-7 rounded-xl border text-xs font-bold flex items-center justify-center shrink-0 transition-all",
                    isSelected
                      ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                      : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)]"
                  )}>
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
          {(isLast || allAnswered) && (
            <Button
              variant="accent"
              size="md"
              disabled={!allAnswered}
              onClick={onSubmit}
              className="min-w-[140px]"
            >
              <Trophy size={16} />
              {allAnswered ? "Submit Quiz" : `${totalQ - answeredCount} left`}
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

// ─── Submitting Phase ─────────────────────────────────────────────────────────
function SubmittingPhase() {
  return (
    <div className="flex flex-col items-center justify-center py-24 space-y-6">
      <div className="relative">
        <div className="h-20 w-20 rounded-full bg-[var(--accent-soft)] flex items-center justify-center">
          <Sparkles size={32} className="text-[var(--accent)] animate-pulse" />
        </div>
      </div>
      <div className="text-center space-y-2">
        <div className="font-display text-xl font-semibold">Scoring your answers…</div>
        <div className="text-sm text-[var(--ink-muted)]">AI is preparing your personalized feedback</div>
      </div>
    </div>
  );
}

// ─── Results Phase ────────────────────────────────────────────────────────────
function ResultsPhase({ quiz, onRetry, onPracticeWeakTopic, isPracticeLoading, focusTopic }) {
  const score = quiz.score;
  const total = quiz.totalQuestions;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const feedback = quiz.aiFeedback;

  const weakTopics = feedback?.topicBreakdown?.filter(t => t.needsImprovement) || [];

  const grade = pct >= 90 ? { label: "Excellent!", tone: "success", color: "text-green-600" }
    : pct >= 70 ? { label: "Good Job!", tone: "success", color: "text-[var(--accent-strong)]" }
    : pct >= 50 ? { label: "Keep Going", tone: "warning", color: "text-[var(--warning)]" }
    : { label: "Needs Work", tone: "danger", color: "text-[var(--danger)]" };

  // Circumference for SVG ring
  const radius = 52;
  const circ = 2 * Math.PI * radius;
  const dash = (pct / 100) * circ;

  return (
    <div className="space-y-6">
      {/* Score hero */}
      <Card className="overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center gap-8 py-4">
          {/* SVG Score Ring */}
          <div className="relative shrink-0">
            <svg width="140" height="140" className="-rotate-90">
              <circle cx="70" cy="70" r={radius} fill="none" stroke="var(--surface-2)" strokeWidth="10" />
              <circle
                cx="70" cy="70" r={radius}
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
                {quiz.focusTopic ? `Focused on: ${quiz.focusTopic}` : `${quiz.difficulty === "hard" ? "Hard" : "Normal"} difficulty · ${quiz.resumeTitle}`}
              </div>
            </div>

            {feedback?.summary && (
              <p className="text-sm text-[var(--ink)] leading-relaxed bg-[var(--surface-2)] rounded-2xl px-4 py-3">
                {feedback.summary}
              </p>
            )}

            <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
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
                      {t.needsImprovement && (
                        <Badge tone="warning">Needs practice</Badge>
                      )}
                    </div>
                    <span className="tabular font-medium text-[var(--ink-muted)]">{t.correct}/{t.total}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--surface-2)] overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-700",
                        topicPct >= 70 ? "bg-[var(--success)]" : topicPct >= 50 ? "bg-[var(--warning)]" : "bg-[var(--danger)]"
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
                onClick={() => onPracticeWeakTopic(t.topic)}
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

// ─── Q&A Review ───────────────────────────────────────────────────────────────
function QAReview({ quiz }) {
  const [open, setOpen] = useState(false);

  return (
    <Card>
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between text-left"
      >
        <CardTitle className="text-base flex items-center gap-2">
          <BookOpen size={15} className="text-[var(--accent)]" />
          Review All Questions
        </CardTitle>
        <ChevronRight size={16} className={cn("text-[var(--ink-muted)] transition-transform duration-200", open && "rotate-90")} />
      </button>

      {open && (
        <div className="mt-5 space-y-5 border-t border-[var(--border)] pt-5">
          {quiz.questions.map((q, qi) => {
            const answer = quiz.answers?.find(a => a.questionIndex === qi);
            const isCorrect = answer?.isCorrect;
            const selectedIndex = answer?.selectedIndex;

            return (
              <div key={qi} className="space-y-3">
                <div className="flex items-start gap-2">
                  <span className={cn(
                    "h-6 w-6 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                    isCorrect ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  )}>
                    {isCorrect
                      ? <CheckCircle2 size={13} />
                      : <XCircle size={13} />
                    }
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
                          isCorrectOption ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                            : isSelectedWrong ? "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400"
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
