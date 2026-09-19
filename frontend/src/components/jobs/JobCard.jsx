import { ExternalLink, MapPin, Clock, Wifi, Building2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

function timeAgo(dateStr) {
  if (!dateStr) return null;
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function LogoAvatar({ logo, company }) {
  if (logo) {
    return (
      <img
        src={logo}
        alt={company}
        className="h-12 w-12 rounded-2xl object-contain border border-[var(--border)] bg-white p-1.5 shrink-0"
        onError={(e) => {
          e.currentTarget.style.display = "none";
          if (e.currentTarget.nextSibling) {
            e.currentTarget.nextSibling.style.display = "flex";
          }
        }}
      />
    );
  }
  return (
    <div className="h-12 w-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-strong)] font-bold text-lg flex items-center justify-center shrink-0">
      {company?.[0]?.toUpperCase() || <Building2 size={20} />}
    </div>
  );
}

export function JobCard({ job }) {
  const postedLabel = timeAgo(job.postedAt);

  return (
    <div className="group flex flex-col gap-4 p-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/40 hover:shadow-card transition-all duration-200">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <LogoAvatar logo={job.logo} company={job.company} />
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-[var(--ink)] leading-snug truncate" title={job.title}>
              {job.title}
            </h3>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5 truncate font-medium">
              {job.company}
            </p>
          </div>
        </div>

        {/* Match Score Badge */}
        {job.matchScore && (
          <span
            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-tight shadow-sm ${
              job.matchScore >= 85
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60"
                : "bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60"
            }`}
          >
            <Sparkles size={11} className={job.matchScore >= 85 ? "text-emerald-500" : "text-blue-500"} />
            {job.matchScore}% Match
          </span>
        )}
      </div>

      {/* Meta badges */}
      <div className="flex flex-wrap items-center gap-1.5">
        {job.isRemote && (
          <Badge tone="success" className="flex items-center gap-1 text-[10px]">
            <Wifi size={9} /> Remote
          </Badge>
        )}
        {job.employmentType && (
          <Badge tone="neutral" className="text-[10px]">
            {job.employmentType.replace(/_/g, " ")}
          </Badge>
        )}
        {job.salary && (
          <Badge tone="accent" className="text-[10px]">
            {job.salary}
          </Badge>
        )}
        {job.source && (
          <span className="text-[10px] text-[var(--ink-muted)] opacity-60 ml-auto">
            via {job.source}
          </span>
        )}
      </div>

      {/* Matched Skills */}
      {job.matchedSkills && job.matchedSkills.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[10px] font-medium text-[var(--ink-muted)]">Matched skills:</span>
          {job.matchedSkills.map((skill) => (
            <span
              key={skill}
              className="px-2 py-0.5 rounded-lg bg-[var(--surface-2)] text-[var(--ink)] text-[10px] font-medium border border-[var(--border)]"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      {/* Location + posted */}
      <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
        {job.location && (
          <span className="flex items-center gap-1 truncate">
            <MapPin size={11} className="shrink-0" />
            {job.location}
          </span>
        )}
        {postedLabel && (
          <span className="flex items-center gap-1 shrink-0 ml-2">
            <Clock size={10} />
            {postedLabel}
          </span>
        )}
      </div>

      {/* Description snippet */}
      {job.description && (
        <p className="text-xs text-[var(--ink-muted)] leading-relaxed line-clamp-3">
          {job.description}
        </p>
      )}

      {/* Apply button */}
      <a
        href={job.applyUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-auto block"
      >
        <Button
          variant="accent"
          size="sm"
          className="w-full group-hover:shadow-md transition-shadow"
        >
          Apply Now <ExternalLink size={12} className="ml-1" />
        </Button>
      </a>
    </div>
  );
}
