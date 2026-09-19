import { ArrowRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";

export function TailoredBullets({ items = [], title, description }) {
  if (!items.length) return null;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          <CardDescription className="mt-1">{description}</CardDescription>
        </div>
      </CardHeader>

      <div className="space-y-4">
        {items.map((item, i) => (
          <div
            key={i}
            className="rounded-2xl border border-[var(--border)] overflow-hidden"
          >
            {/* Original → Tailored */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border)]">
              {/* Original */}
              <div className="p-4">
                <div className="text-[10px] uppercase tracking-wider font-semibold text-[var(--ink-muted)] mb-2">
                  Original
                </div>
                <p className="text-sm text-[var(--ink)] leading-relaxed">
                  {item.original}
                </p>
              </div>

              {/* Tailored */}
              <div className="p-4 bg-[var(--accent-soft)]/30">
                <div className="flex items-center gap-1.5 mb-2">
                  <ArrowRight
                    size={10}
                    className="text-[var(--accent-strong)]"
                  />
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--accent-strong)]">
                    Tailored
                  </span>
                </div>
                <p className="text-sm text-[var(--ink)] leading-relaxed">
                  {item.tailored}
                </p>
              </div>
            </div>

            {/* Rationale */}
            {item.rationale && (
              <div className="px-4 py-3 bg-[var(--surface-2)] border-t border-[var(--border)]">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--ink-muted)] mr-2">
                  Why
                </span>
                <span className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  {item.rationale}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
