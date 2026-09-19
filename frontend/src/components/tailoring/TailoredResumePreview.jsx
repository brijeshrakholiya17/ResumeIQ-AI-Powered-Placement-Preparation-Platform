import { useMemo } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { Download, Loader2, Sparkles } from "lucide-react";
import { TailoredResumeDocument } from "@/components/export/TailoredResumeDocument";
import { Button } from "@/components/ui/Button";

/** Build a Map from original bullet text → tailored text */
function buildRewriteMap(items) {
  const map = new Map();
  for (const item of items || []) {
    if (item.original && item.tailored) {
      map.set(item.original.trim(), item.tailored.trim());
    }
  }
  return map;
}

function SectionHeader({ children }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span
        style={{ letterSpacing: "0.12em" }}
        className="text-[10px] font-bold uppercase text-[var(--accent-strong)]"
      >
        {children}
      </span>
      <div className="flex-1 h-px bg-[var(--border)]" />
    </div>
  );
}

function TailoredBadge({ children }) {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--accent-strong)] bg-[var(--accent-soft)] px-2 py-0.5 rounded-full">
      <Sparkles size={9} />
      {children}
    </span>
  );
}

function Bullet({ text, isTailored }) {
  return (
    <div className="flex items-start gap-2 mb-1.5">
      <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[var(--accent-strong)] shrink-0" />
      <p className={`text-sm leading-relaxed flex-1 ${isTailored ? "text-[var(--accent-strong)]" : "text-[var(--ink)]"}`}>
        {text}
        {isTailored && (
          <span className="ml-2 text-[9px] font-semibold uppercase tracking-wide text-[var(--accent-strong)] opacity-70">
            · AI
          </span>
        )}
      </p>
    </div>
  );
}

export function TailoredResumePreview({ user, version, tailoring, pdfDocProps, pdfFileName }) {
  const p = version?.parsedSections || {};
  const basics = p.basics || {};

  const displayName = basics.name?.trim() || user?.fullName || user?.name || "Your Name";
  const displayEmail = basics.email?.trim() || user?.email || "";

  const summaryText = tailoring?.tailoredSummary || p.summary || "";
  const isSummaryTailored = !!(tailoring?.tailoredSummary);

  const skills = tailoring?.tailoredSkills?.length ? tailoring.tailoredSkills : p.skills || [];
  const isSkillsTailored = !!(tailoring?.tailoredSkills?.length);

  const expRewriteMap = useMemo(() => buildRewriteMap(tailoring?.tailoredExperience), [tailoring]);
  const projRewriteMap = useMemo(() => buildRewriteMap(tailoring?.tailoredProjects), [tailoring]);

  const jobLabel = [tailoring?.jobTitle, tailoring?.companyName].filter(Boolean).join(" · ");

  return (
    <div className="space-y-6">
      {/* Download bar */}
      <div className="flex items-center justify-between px-5 py-3 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/20">
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-[var(--accent-strong)]" />
          <p className="text-sm font-medium text-[var(--accent-strong)]">
            {jobLabel ? `Tailored for ${jobLabel}` : "AI-tailored resume ready"}
          </p>
        </div>
        <PDFDownloadLink
          document={<TailoredResumeDocument {...pdfDocProps} />}
          fileName={pdfFileName}
        >
          {({ loading }) => (
            <Button variant="accent" size="sm" disabled={loading}>
              {loading ? (
                <><Loader2 size={13} className="animate-spin" /> Preparing…</>
              ) : (
                <><Download size={13} /> Download PDF</>
              )}
            </Button>
          )}
        </PDFDownloadLink>
      </div>

      {/* Resume card */}
      <div className="bg-white rounded-3xl border border-[var(--border)] shadow-card overflow-hidden">
        {/* Header */}
        <div className="px-10 pt-10 pb-6 border-b border-[var(--border)]">
          <h1 className="text-3xl font-bold tracking-tight text-[#111418] mb-1">{displayName}</h1>
          {basics.title && (
            <p className="text-sm text-[#2F4A3A] tracking-wide mb-3">{basics.title}</p>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#5C6470]">
            {basics.location && <span>{basics.location}</span>}
            {displayEmail && <a href={`mailto:${displayEmail}`} className="hover:underline">{displayEmail}</a>}
            {basics.phone && <span>{basics.phone}</span>}
            {(basics.links || []).map((l, i) => (
              <a key={i} href={l.url} target="_blank" rel="noreferrer" className="text-[#2F4A3A] hover:underline">
                {l.label || l.url}
              </a>
            ))}
          </div>
        </div>

        <div className="px-10 py-8 space-y-8">
          {/* Summary */}
          {summaryText && (
            <div>
              <SectionHeader>Summary</SectionHeader>
              <div className="flex items-start gap-3">
                {isSummaryTailored && (
                  <div className="mt-0.5 shrink-0">
                    <TailoredBadge>Tailored</TailoredBadge>
                  </div>
                )}
                <p className={`text-sm leading-relaxed flex-1 ${isSummaryTailored ? "text-[var(--accent-strong)]" : "text-[var(--ink)]"}`}>
                  {summaryText}
                </p>
              </div>
            </div>
          )}

          {/* Experience */}
          {p.experience?.length > 0 && (
            <div>
              <SectionHeader>Experience</SectionHeader>
              <div className="space-y-6">
                {p.experience.map((exp, i) => (
                  <div key={i}>
                    <div className="flex items-baseline justify-between mb-0.5">
                      <span className="text-sm font-bold text-[var(--ink)]">{exp.role || "Role"}</span>
                      {exp.period && <span className="text-xs text-[var(--ink-muted)]">{exp.period}</span>}
                    </div>
                    {(exp.company || exp.location) && (
                      <p className="text-xs text-[var(--ink-muted)] mb-2">
                        <span className="font-semibold text-[#2F4A3A]">{exp.company}</span>
                        {exp.company && exp.location && " · "}
                        {exp.location}
                      </p>
                    )}
                    <div className="space-y-0.5">
                      {(exp.bullets || []).map((b, j) => {
                        const tailored = expRewriteMap.get(b.trim());
                        return <Bullet key={j} text={tailored || b} isTailored={!!tailored} />;
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {p.projects?.length > 0 && (
            <div>
              <SectionHeader>Projects</SectionHeader>
              <div className="space-y-4">
                {p.projects.map((proj, i) => {
                  const tailoredDesc = projRewriteMap.get(proj.description?.trim()) || proj.description;
                  const isTailored = !!(projRewriteMap.get(proj.description?.trim()));
                  return (
                    <div key={i}>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-sm font-bold text-[var(--ink)]">{proj.name}</span>
                        {proj.tech?.length > 0 && (
                          <span className="text-xs text-[#2F4A3A]">{proj.tech.join(" · ")}</span>
                        )}
                        {isTailored && <TailoredBadge>Tailored</TailoredBadge>}
                      </div>
                      {tailoredDesc && (
                        <p className={`text-sm leading-relaxed ${isTailored ? "text-[var(--accent-strong)]" : "text-[var(--ink)]"}`}>
                          {tailoredDesc}
                        </p>
                      )}
                      {proj.links?.length > 0 && (
                        <div className="flex gap-3 mt-1">
                          {proj.links.map((l, j) => (
                            <a key={j} href={l.url} target="_blank" rel="noreferrer"
                              className="text-xs text-[#2F4A3A] hover:underline">
                              {l.label || l.url}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Education */}
          {p.education?.length > 0 && (
            <div>
              <SectionHeader>Education</SectionHeader>
              <div className="space-y-3">
                {p.education.map((edu, i) => (
                  <div key={i}>
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm font-bold text-[var(--ink)]">{edu.degree}</span>
                      {edu.period && <span className="text-xs text-[var(--ink-muted)]">{edu.period}</span>}
                    </div>
                    <p className="text-xs text-[#2F4A3A]">
                      {edu.school}{edu.location ? ` · ${edu.location}` : ""}
                    </p>
                    {edu.details && (
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5">{edu.details}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills */}
          {skills.length > 0 && (
            <div>
              <SectionHeader>
                <span>Skills</span>
                {isSkillsTailored && <TailoredBadge>Reordered by AI</TailoredBadge>}
              </SectionHeader>
              <div className="flex flex-wrap gap-2">
                {skills.map((s, i) => (
                  <span key={i} className="px-3 py-1 text-xs font-medium rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {p.certifications?.length > 0 && (
            <div>
              <SectionHeader>Certifications</SectionHeader>
              <div className="space-y-2">
                {p.certifications.map((c, i) => (
                  <div key={i} className="flex items-baseline justify-between">
                    <p className="text-sm font-semibold text-[var(--ink)]">
                      {c.name}
                      {c.issuer && <span className="ml-2 font-normal text-[var(--ink-muted)]">· {c.issuer}</span>}
                    </p>
                    {c.year && <span className="text-xs text-[var(--ink-muted)]">{c.year}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Languages + Interests */}
          {(p.languages?.length > 0 || p.interests?.length > 0) && (
            <div className="grid grid-cols-2 gap-6">
              {p.languages?.length > 0 && (
                <div>
                  <SectionHeader>Languages</SectionHeader>
                  <div className="flex flex-wrap gap-3">
                    {p.languages.map((l, i) => (
                      <span key={i} className="text-sm text-[var(--ink)]">{l}</span>
                    ))}
                  </div>
                </div>
              )}
              {p.interests?.length > 0 && (
                <div>
                  <SectionHeader>Interests</SectionHeader>
                  <div className="flex flex-wrap gap-3">
                    {p.interests.map((l, i) => (
                      <span key={i} className="text-sm text-[var(--ink)]">{l}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
