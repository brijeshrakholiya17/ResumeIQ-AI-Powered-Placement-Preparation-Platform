import { ResumeDocument } from "./ResumeDocument";
import { getTailoredVersion } from "@/utils/tailoringUtils";

/**
 * Unified PDF document wrapper for tailored resumes.
 * Overlays AI tailoring data (summary, skills, experience rewrites, project rewrites)
 * on top of the original parsed resume sections and routes through the master
 * ResumeDocument template pipeline.
 *
 * Fully backward-compatible: supports any templateId (defaults to 'classic').
 *
 * @param {Object} props
 * @param {Object} [props.user] - Authenticated user profile
 * @param {Object} props.version - Original ResumeVersion object
 * @param {Object} props.tailoring - Tailoring result object
 * @param {string} [props.title] - Document title metadata
 * @param {string} [props.templateId="classic"] - Selected template ID
 */
export function TailoredResumeDocument({
  user,
  version,
  tailoring,
  title,
  templateId = "classic",
  customOptions,
}) {
  const tailoredVersion = getTailoredVersion(version, tailoring);

  const p = tailoredVersion?.parsedSections || {};
  const basics = p.basics || {};
  const displayName = basics.name?.trim() || user?.fullName || user?.name || "Your Name";
  const docTitle = title || `${displayName} — Tailored Resume`;

  return (
    <ResumeDocument
      user={user}
      version={tailoredVersion}
      title={docTitle}
      templateId={templateId}
      customOptions={customOptions}
    />
  );
}

export default TailoredResumeDocument;
