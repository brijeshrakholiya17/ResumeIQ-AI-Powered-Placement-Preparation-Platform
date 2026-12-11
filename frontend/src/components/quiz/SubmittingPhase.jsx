import { Sparkles } from "lucide-react";

export function SubmittingPhase() {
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

export default SubmittingPhase;
