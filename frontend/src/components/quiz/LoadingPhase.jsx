import { useState, useEffect } from "react";
import { BrainCircuit } from "lucide-react";

export function LoadingPhase({ difficulty, role }) {
  const [dots, setDots] = useState(".");

  useEffect(() => {
    const t = setInterval(() => setDots((d) => (d.length >= 3 ? "." : d + ".")), 500);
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
      <div className="text-center space-y-2 max-w-md">
        <div className="font-display text-xl font-semibold">Generating your quiz{dots}</div>
        <div className="text-sm text-[var(--ink-muted)] leading-relaxed">
          AI is crafting {difficulty === "hard" ? "challenging" : "practical"} technical questions for{" "}
          <span className="font-semibold text-[var(--ink)]">{role || "your role"}</span>
        </div>
        <div className="text-xs text-[var(--ink-muted)]">
          Questions test role-based technical concepts and engineering decisions — personal trivia is disabled.
        </div>
      </div>
      <div className="w-48 h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
        <div className="h-full bg-[var(--accent)] rounded-full animate-pulse w-2/3" />
      </div>
    </div>
  );
}

export default LoadingPhase;
