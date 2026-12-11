/**
 * Utility functions for applying tailored resume overlays to ResumeVersion data.
 */

/**
 * Builds a Map from original bullet/description text → tailored text.
 *
 * @param {Array<{ original?: string, tailored?: string }>} items
 * @returns {Map<string, string>}
 */
export function buildRewriteMap(items) {
  const map = new Map();
  for (const item of items || []) {
    if (item?.original && item?.tailored) {
      map.set(item.original.trim(), item.tailored.trim());
    }
  }
  return map;
}

/**
 * Produces an immutable derived ResumeVersion object with tailored overlays applied
 * (tailored summary, tailored skills, rewritten experience bullets, rewritten project descriptions).
 *
 * All non-tailored sections (basics, education, certifications, languages, interests)
 * are cleanly preserved without data loss or permanent schema mutations.
 *
 * @param {Object} version - Original ResumeVersion object
 * @param {Object} tailoring - Tailoring result object from backend
 * @returns {Object} Derived tailored ResumeVersion object
 */
export function getTailoredVersion(version, tailoring) {
  if (!version?.parsedSections) return version;
  if (!tailoring) return version;

  const p = version.parsedSections;
  const expRewriteMap = buildRewriteMap(tailoring.tailoredExperience);
  const projRewriteMap = buildRewriteMap(tailoring.tailoredProjects);

  return {
    ...version,
    parsedSections: {
      ...p,
      summary: tailoring.tailoredSummary || p.summary,
      skills: tailoring.tailoredSkills?.length ? tailoring.tailoredSkills : p.skills,
      experience: (p.experience || []).map((exp) => ({
        ...exp,
        bullets: (exp.bullets || []).map(
          (b) => expRewriteMap.get(typeof b === "string" ? b.trim() : "") || b
        ),
      })),
      projects: (p.projects || []).map((proj) => ({
        ...proj,
        description:
          projRewriteMap.get(
            typeof proj.description === "string" ? proj.description.trim() : ""
          ) || proj.description,
      })),
    },
  };
}
