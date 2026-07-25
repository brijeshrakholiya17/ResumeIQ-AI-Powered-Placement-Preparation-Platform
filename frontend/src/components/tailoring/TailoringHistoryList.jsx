import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Trash2, ChevronRight, Target } from "lucide-react";
import { relativeTime } from "@/lib/utils";

export function TailoringHistoryList({
  tailorings = [],
  isLoading,
  onSelect,
  onDelete,
  isDeleting,
}) {
  if (isLoading) return null;
  if (!tailorings.length) return null;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="text-base">Tailoring History</CardTitle>
          <CardDescription className="mt-1">
            Past tailoring results for this resume
          </CardDescription>
        </div>
        <Badge tone="neutral">{tailorings.length}</Badge>
      </CardHeader>

      <div className="space-y-2">
        {tailorings.map((t) => (
          <div
            key={t._id}
            onClick={() => onSelect(t._id)}
            className="flex items-center gap-3 p-3 rounded-xl border border-[var(--border)] cursor-pointer hover:bg-[var(--surface-2)] transition-colors group"
          >
            <div className="h-10 w-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-strong)] flex items-center justify-center shrink-0">
              <Target size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-[var(--ink)] truncate">
                {t.jobTitle || "Untitled Job"}
                {t.companyName ? ` · ${t.companyName}` : ""}
              </div>
              <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                {relativeTime(t.createdAt)} · Score{" "}
                <span className="text-[var(--accent-strong)] font-semibold tabular-nums">
                  {t.matchScore}
                </span>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(t._id);
              }}
              disabled={isDeleting}
              className="h-8 w-8 rounded-full hover:bg-[var(--surface-2)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--danger)] transition-colors opacity-0 group-hover:opacity-100"
              title="Delete"
            >
              <Trash2 size={14} />
            </button>

            <ChevronRight
              size={14}
              className="text-[var(--ink-muted)] shrink-0"
            />
          </div>
        ))}
      </div>
    </Card>
  );
}
