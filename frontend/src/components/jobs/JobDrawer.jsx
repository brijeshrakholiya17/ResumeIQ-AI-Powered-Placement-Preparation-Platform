import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  X,
  Building2,
  MapPin,
  Clock,
  Wifi,
  Sparkles,
  CheckCircle2,
  ArrowUpRight,
  Target,
} from "lucide-react";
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

function DrawerLogoAvatar({ logo, company }) {
  if (logo) {
    return (
      <img
        src={logo}
        alt={company}
        className="h-14 w-14 rounded-2xl object-contain border border-[var(--border)] bg-white p-2 shrink-0"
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
    <div className="h-14 w-14 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-strong)] font-bold text-xl flex items-center justify-center shrink-0">
      {company?.[0]?.toUpperCase() || <Building2 size={24} />}
    </div>
  );
}

export function JobDrawer({ isOpen, onClose, job, jobData }) {
  const currentJob = job || jobData;
  const nav = useNavigate();

  // Close on escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !currentJob) return null;

  const postedLabel = timeAgo(currentJob.postedAt);

  function handleTailorClick() {
    onClose();
    nav("/tailoring", {
      state: {
        autoJob: {
          jobTitle: currentJob.title,
          companyName: currentJob.company,
          jobDescription: currentJob.description,
        },
      },
    });
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Container */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-xl bg-[var(--surface)] shadow-2xl border-l border-[var(--border)] flex flex-col h-full animate-in slide-in-from-right duration-250 ease-out">
          {/* Header */}
          <div className="p-6 border-b border-[var(--border)] flex items-start justify-between gap-4 bg-[var(--surface-2)]/40">
            <div className="flex items-start gap-3.5 min-w-0">
              <DrawerLogoAvatar logo={currentJob.logo} company={currentJob.company} />
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-[var(--ink)] leading-snug break-words">
                  {currentJob.title}
                </h2>
                <p className="text-sm text-[var(--ink-muted)] font-medium mt-0.5">
                  {currentJob.company}
                </p>

                <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)] mt-2 flex-wrap">
                  {currentJob.location && (
                    <span className="flex items-center gap-1">
                      <MapPin size={12} className="shrink-0 text-[var(--accent)]" />
                      {currentJob.location}
                    </span>
                  )}
                  {postedLabel && (
                    <span className="flex items-center gap-1">
                      <Clock size={12} className="shrink-0" />
                      {postedLabel}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="h-8 w-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3,var(--surface-2))] text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center justify-center shrink-0 transition-colors"
              aria-label="Close job drawer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Match Score & Badges Card */}
            <div className="p-4 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--border)] space-y-3.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                {currentJob.matchScore ? (
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      currentJob.matchScore >= 85
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
                        : "bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800"
                    }`}
                  >
                    <Sparkles size={13} className={currentJob.matchScore >= 85 ? "text-emerald-500" : "text-blue-500"} />
                    {currentJob.matchScore}% Match for your Resume
                  </span>
                ) : (
                  <span className="text-xs text-[var(--ink-muted)] font-medium">
                    Verified Job Opening
                  </span>
                )}

                {currentJob.source && (
                  <span className="text-[11px] text-[var(--ink-muted)] font-medium">
                    Source: {currentJob.source}
                  </span>
                )}
              </div>

              {/* Meta Tags */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {currentJob.isDirectATS && (
                  <Badge tone="accent" className="flex items-center gap-1 text-xs">
                    <CheckCircle2 size={11} /> Direct Opening
                  </Badge>
                )}
                {currentJob.isRemote && (
                  <Badge tone="success" className="flex items-center gap-1 text-xs">
                    <Wifi size={11} /> Remote
                  </Badge>
                )}
                {currentJob.employmentType && (
                  <Badge tone="neutral" className="text-xs capitalize">
                    {currentJob.employmentType.replace(/_/g, " ")}
                  </Badge>
                )}
                {currentJob.salary && (
                  <Badge tone="accent" className="text-xs">
                    {currentJob.salary}
                  </Badge>
                )}
              </div>

              {/* Matched Skills in Drawer */}
              {currentJob.matchedSkills && currentJob.matchedSkills.length > 0 && (
                <div className="pt-2 border-t border-[var(--border)]/60 space-y-1.5">
                  <div className="text-[11px] font-bold text-[var(--ink-muted)] uppercase tracking-wider">
                    Matched Skills from Your Resume
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {currentJob.matchedSkills.map((sk) => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold border border-emerald-200/60 dark:border-emerald-800/40"
                      >
                        ✓ {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing Skills in Drawer */}
              {currentJob.missingSkills && currentJob.missingSkills.length > 0 && (
                <div className="pt-2 border-t border-[var(--border)]/60 space-y-1.5">
                  <div className="text-[11px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                    Skills to Consider Adding
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {currentJob.missingSkills.map((sk) => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 text-xs font-medium border border-amber-200/60 dark:border-amber-800/40"
                      >
                        + {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Full Job Description */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wider flex items-center gap-1.5">
                <Target size={14} className="text-[var(--accent)]" /> Job Description
              </h3>
              <div className="text-xs text-[var(--ink)] leading-relaxed whitespace-pre-wrap rounded-2xl bg-[var(--surface-2)]/30 p-4 border border-[var(--border)] max-h-[420px] overflow-y-auto">
                {currentJob.description || "No full description provided for this opening."}
              </div>
            </div>
          </div>

          {/* Footer with Action Buttons */}
          <div className="p-5 border-t border-[var(--border)] bg-[var(--surface)] grid grid-cols-2 gap-3">
            <a
              href={currentJob.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Button
                variant="outline"
                size="md"
                className="w-full text-xs font-semibold justify-center hover:border-[var(--accent)]"
              >
                Apply on Company Site <ArrowUpRight size={14} className="ml-1.5 opacity-75" />
              </Button>
            </a>

            <Button
              variant="accent"
              size="md"
              onClick={handleTailorClick}
              className="w-full text-xs font-semibold justify-center shadow-sm"
            >
              <Sparkles size={13} className="mr-1.5" /> Tailor Resume
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default JobDrawer;
