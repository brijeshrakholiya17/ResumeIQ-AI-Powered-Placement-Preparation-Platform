import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const RADIUS = 130;
const ARC_LENGTH = Math.PI * RADIUS;

function statusFor(score) {
  if (score >= 85) return { label: "Excellent Match", tone: "success" };
  if (score >= 70) return { label: "Strong Match", tone: "success" };
  if (score >= 55) return { label: "Fair Match", tone: "warning" };
  if (score > 0) return { label: "Weak Match", tone: "danger" };
  return { label: "No score", tone: "neutral" };
}

function useCountUp(target, duration = 1100) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (target == null) return;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

export function MatchGauge({ score = 0 }) {
  const safeScore = Math.max(0, Math.min(100, score || 0));
  const pct = safeScore / 100;
  const dashLength = ARC_LENGTH * pct;
  const status = statusFor(safeScore);
  const animated = useCountUp(safeScore);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div>
          <CardTitle className="text-base">JD Match Score</CardTitle>
          <CardDescription className="mt-1">
            How closely your resume aligns with the job
          </CardDescription>
        </div>
        <Badge tone={status.tone}>{status.label}</Badge>
      </CardHeader>

      <div className="flex-1 flex flex-col items-center justify-center gap-4 py-2">
        <div className="relative w-full max-w-[360px]">
          <svg
            viewBox="0 0 300 170"
            className="w-full h-auto block"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <linearGradient id="matchGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--accent)" />
                <stop offset="100%" stopColor="var(--accent-strong)" />
              </linearGradient>
            </defs>

            {/* Track */}
            <path
              d={`M 20 155 A ${RADIUS} ${RADIUS} 0 0 1 280 155`}
              fill="none"
              stroke="var(--surface-2)"
              strokeWidth="14"
              strokeLinecap="round"
            />

            {/* Value arc */}
            <motion.path
              d={`M 20 155 A ${RADIUS} ${RADIUS} 0 0 1 280 155`}
              fill="none"
              stroke="url(#matchGrad)"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={ARC_LENGTH}
              initial={{ strokeDashoffset: ARC_LENGTH }}
              animate={{ strokeDashoffset: ARC_LENGTH - dashLength }}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>

          <div className="absolute inset-x-0 top-[46%] flex flex-col items-center pointer-events-none">
            <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)] font-semibold">
              Match
            </div>
            <div className="font-display tabular text-[60px] font-semibold tracking-tight text-[var(--ink)] leading-none mt-1.5">
              {animated}
            </div>
            <div className="text-[11px] text-[var(--ink-muted)] mt-1">
              out of 100
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
