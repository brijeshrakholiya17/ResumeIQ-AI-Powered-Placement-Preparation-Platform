import { Document } from "@react-pdf/renderer";
import { getResumeTemplate } from "./resumeTemplateRegistry";

/**
 * Master Resume Document Router.
 * Wraps the selected resume template in a top-level @react-pdf/renderer <Document>
 * with metadata (title, author).
 *
 * Fully backward-compatible: if `templateId` is omitted, defaults to 'classic'.
 *
 * @param {Object} props
 * @param {Object} [props.user] - Authenticated user profile for fallbacks
 * @param {Object} props.version - Active ResumeVersion document with parsedSections
 * @param {string} [props.title] - Resume title for document metadata
 * @param {string} [props.templateId="classic"] - ID of the template to render
 */
export function ResumeDocument({ user, version, data, title, templateId = "classic", customOptions }) {
  const p = data || version?.parsedSections || {};
  const basics = p.basics || {};

  const displayName = basics.name?.trim() || user?.fullName || user?.name || "Your Name";
  const docTitle = title || displayName || "Resume";

  const template = getResumeTemplate(templateId);
  const TemplateComponent = template.component;

  return (
    <Document title={docTitle} author={displayName}>
      <TemplateComponent user={user} version={version} data={p} title={title} customOptions={customOptions} />
    </Document>
  );
}

export default ResumeDocument;
