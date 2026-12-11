import { MapPin, Clock, Wifi, Building2, Sparkles, CheckCircle2, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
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

export function JobCard({ job, onSelect }) {
  const nav = useNavigate();
  const postedLabel = timeAgo(job.postedAt);

  function handleTailorClick(e) {
    e?.stopPropagation();
    nav("/tailoring", {
      state: {
        autoJob: {
          jobTitle: job.title,
          companyName: job.company,
          jobDescription: job.description,
        },
      },
    });
  }

  return (
    <div
      onClick={onSelect ? () => onSelect(job) : undefined}
      className={`group flex flex-col justify-between gap-4 p-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/40 hover:shadow-card transition-all duration-200 ${
        onSelect ? "cursor-pointer" : ""
      }`}
    >
      <div className="space-y-3.5">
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
          {job.isDirectATS && (
            <Badge tone="accent" className="flex items-center gap-1 text-[10px] font-semibold">
              <CheckCircle2 size={10} /> Direct Opening
            </Badge>
          )}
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
            <span className="text-[10px] text-[var(--ink-muted)] opacity-70 ml-auto font-medium">
              via {job.source}
            </span>
          )}
        </div>

        {/* Matched Skills */}
        {job.matchedSkills && job.matchedSkills.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[10px] font-medium text-[var(--ink-muted)]">Matched:</span>
            {job.matchedSkills.map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold border border-emerald-200/60 dark:border-emerald-800/40"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        {/* Missing Skills (Skill Gap Alert) */}
        {job.missingSkills && job.missingSkills.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-medium text-[var(--ink-muted)]">Consider adding:</span>
            {job.missingSkills.map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 text-[10px] font-medium border border-amber-200/60 dark:border-amber-800/40"
              >
                + {skill}
              </span>
            ))}
          </div>
        )}

        {/* Location + posted */}
        <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)] pt-0.5">
          {job.location && (
            <span className="flex items-center gap-1 truncate" title={job.location}>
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
      </div>

      {/* Dual Action Buttons: Apply Direct & Tailor Resume */}
      <div className="pt-2 border-t border-[var(--border)]/60 grid grid-cols-2 gap-2 mt-auto">
        <a
          href={job.applyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block"
        >
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs font-semibold justify-center hover:border-[var(--accent)]"
          >
            Apply Now <ArrowUpRight size={13} className="ml-1 opacity-70" />
          </Button>
        </a>

        <Button
          variant="accent"
          size="sm"
          onClick={handleTailorClick}
          className="w-full text-xs font-semibold justify-center shadow-sm"
        >
          <Sparkles size={12} className="mr-1" /> Tailor Resume
        </Button>
      </div>
    </div>
  );
}

export default JobCard;
