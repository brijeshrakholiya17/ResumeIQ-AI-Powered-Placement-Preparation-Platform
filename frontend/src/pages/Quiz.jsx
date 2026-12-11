import { useState } from "react";
import { BrainCircuit, History as HistoryIcon } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useResumesList } from "@/hooks/useResumes";
import { useGenerateQuiz, useSubmitQuiz, useQuizHistory, useResumeRole } from "@/hooks/useQuiz";
import { quizApi } from "@/api/quiz";
import { cn } from "@/lib/utils";
import {
  QuizSetup,
  PastQuizzes,
  ActiveQuiz,
  QuizResults,
  LoadingPhase,
  SubmittingPhase,
} from "@/components/quiz";

// ─── Phase constants ─────────────────────────────────────────────────────────
const PHASE = {
  SETUP: "setup",
  LOADING: "loading",
  QUIZ: "quiz",
  SUBMITTING: "submitting",
  RESULTS: "results",
};

// ─── Main Page Orchestrator ──────────────────────────────────────────────────
export default function Quiz() {
  const [activeTab, setActiveTab] = useState("quiz"); // "quiz" | "history"
  const [phase, setPhase] = useState(PHASE.SETUP);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({}); // { questionIndex: selectedIndex }
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedResume, setSelectedResume] = useState("");
  const [difficulty, setDifficulty] = useState("normal");
  const [completedQuiz, setCompletedQuiz] = useState(null);
  const [focusTopic, setFocusTopic] = useState(null);
  const [returnTo, setReturnTo] = useState("quiz");
  const [reviewLoadingId, setReviewLoadingId] = useState(null);

  const { data: resumes = [], isLoading: resumesLoading } = useResumesList();
  const { data: history = [], isLoading: historyLoading } = useQuizHistory();
  const { data: roleData, isLoading: roleLoading } = useResumeRole(selectedResume);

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
      setReturnTo("quiz");
      setPhase(PHASE.RESULTS);
    },
    onError: () => setPhase(PHASE.QUIZ),
  });

  function handleGenerate(topic = null) {
    if (!selectedResume) return;
    setFocusTopic(topic);
    setPhase(PHASE.LOADING);
    generateMutation.mutate({
      resumeId: selectedResume,
      difficulty,
      focusTopic: topic,
      role: roleData?.role || null,
    });
  }

  async function handleViewPastQuiz(quizId, source = "history") {
    setReviewLoadingId(quizId);
    try {
      const data = await quizApi.getOne(quizId);
      if (data?.quiz) {
        setCompletedQuiz(data.quiz);
        setReturnTo(source);
        setPhase(PHASE.RESULTS);
      }
    } catch (err) {
      console.error("Failed to load quiz details", err);
    } finally {
      setReviewLoadingId(null);
    }
  }

  function handleRetakeFromHistory(quizItem) {
    if (quizItem.resumeId) {
      setSelectedResume(quizItem.resumeId);
    }
    if (quizItem.difficulty) {
      setDifficulty(quizItem.difficulty);
    }
    setActiveTab("quiz");
  }

  function handleAnswer(questionIndex, selectedIndex) {
    setAnswers((prev) => ({ ...prev, [questionIndex]: selectedIndex }));
  }

  function handleNext() {
    if (currentQ < (quiz?.questions?.length || 0) - 1) {
      setCurrentQ((q) => q + 1);
    }
  }

  function handlePrev() {
    if (currentQ > 0) setCurrentQ((q) => q - 1);
  }

  function handleSubmit() {
    if (!quiz?._id) return;
    const answersArray = Object.entries(answers).map(([qi, si]) => ({
      questionIndex: parseInt(qi, 10),
      selectedIndex: si,
    }));
    setPhase(PHASE.SUBMITTING);
    submitMutation.mutate({ quizId: quiz._id, answers: answersArray });
  }

  function handleRetry() {
    setPhase(PHASE.SETUP);
    setActiveTab("quiz");
    setQuiz(null);
    setAnswers({});
    setCurrentQ(0);
    setCompletedQuiz(null);
    setFocusTopic(null);
  }

  function handleBackFromResults() {
    setCompletedQuiz(null);
    setPhase(PHASE.SETUP);
    if (returnTo === "history") {
      setActiveTab("history");
    } else {
      setActiveTab("quiz");
    }
  }

  function handlePracticeWeakTopic(topic) {
    handleGenerate(topic);
  }

  const answeredCount = Object.keys(answers).length;
  const totalQ = quiz?.questions?.length || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader
          title="Resume Quiz"
          description="Test your knowledge based on your own resume. Get personalized AI feedback."
        />
        {phase === PHASE.SETUP && (
          <div className="inline-flex items-center gap-1 bg-[var(--surface)] border border-[var(--border)] p-1 rounded-full shadow-card shrink-0 self-start sm:self-auto">
            <button
              onClick={() => setActiveTab("quiz")}
              className={cn(
                "h-9 px-4 text-xs font-medium rounded-full transition-colors inline-flex items-center gap-2",
                activeTab === "quiz"
                  ? "bg-[var(--ink)] text-[var(--bg)] shadow-sm font-semibold"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              )}
            >
              <BrainCircuit size={14} />
              Take Quiz
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={cn(
                "h-9 px-4 text-xs font-medium rounded-full transition-colors inline-flex items-center gap-2",
                activeTab === "history"
                  ? "bg-[var(--ink)] text-[var(--bg)] shadow-sm font-semibold"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              )}
            >
              <HistoryIcon size={14} />
              Past Quizzes
              {history.length > 0 && (
                <span
                  className={cn(
                    "tabular text-[10px] px-1.5 py-0.5 rounded-full",
                    activeTab === "history"
                      ? "bg-white/20 text-[var(--bg)] font-semibold"
                      : "bg-[var(--surface-2)] text-[var(--ink-muted)]"
                  )}
                >
                  {history.length}
                </span>
              )}
            </button>
          </div>
        )}
      </div>

      {phase === PHASE.SETUP && activeTab === "quiz" && (
        <QuizSetup
          resumes={resumes}
          resumesLoading={resumesLoading}
          selectedResume={selectedResume}
          setSelectedResume={setSelectedResume}
          difficulty={difficulty}
          setDifficulty={setDifficulty}
          onStart={() => handleGenerate(null)}
          isGenerating={generateMutation.isPending}
          history={history}
          roleData={roleData}
          roleLoading={roleLoading}
          onReviewPastQuiz={(id) => handleViewPastQuiz(id, "quiz")}
          reviewLoadingId={reviewLoadingId}
          onViewAllHistory={() => setActiveTab("history")}
        />
      )}

      {phase === PHASE.SETUP && activeTab === "history" && (
        <PastQuizzes
          history={history}
          isLoading={historyLoading}
          onReview={(id) => handleViewPastQuiz(id, "history")}
          reviewLoadingId={reviewLoadingId}
          onRetake={handleRetakeFromHistory}
          onStartNew={() => setActiveTab("quiz")}
        />
      )}

      {phase === PHASE.LOADING && (
        <LoadingPhase difficulty={difficulty} role={roleData?.role} />
      )}

      {phase === PHASE.QUIZ && quiz && (
        <ActiveQuiz
          quiz={quiz}
          currentQ={currentQ}
          answers={answers}
          answeredCount={answeredCount}
          totalQ={totalQ}
          onAnswer={handleAnswer}
          onNext={handleNext}
          onPrev={handlePrev}
          onSubmit={handleSubmit}
          onJumpTo={setCurrentQ}
        />
      )}

      {phase === PHASE.SUBMITTING && <SubmittingPhase />}

      {phase === PHASE.RESULTS && completedQuiz && (
        <QuizResults
          quiz={completedQuiz}
          onRetry={handleRetry}
          onBack={handleBackFromResults}
          returnTo={returnTo}
          onPracticeWeakTopic={handlePracticeWeakTopic}
          isPracticeLoading={generateMutation.isPending}
          focusTopic={focusTopic}
        />
      )}
    </div>
  );
}
