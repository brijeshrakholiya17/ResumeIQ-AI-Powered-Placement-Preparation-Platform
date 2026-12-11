import { ClassicTemplate } from "./templates/ClassicTemplate";
import { ModernMinimalTemplate } from "./templates/ModernMinimalTemplate";
import { CompactProfessionalTemplate } from "./templates/CompactProfessionalTemplate";
import { StructuredProfessionalTemplate } from "./templates/StructuredProfessionalTemplate";
import { TechnicalModernTemplate } from "./templates/TechnicalModernTemplate";
import PrecisionTemplate from "./templates/PrecisionTemplate.jsx";

/**
 * Registry of supported resume PDF export templates.
 */
export const RESUME_TEMPLATES = [
  {
    id: "classic",
    name: "Classic",
    description: "Traditional, balanced, and authoritative. Clean layout suitable for all industries and academic backgrounds.",
    badge: "Default",
    component: ClassicTemplate,
  },
  {
    id: "precision-developer",
    name: "Precision Developer",
    description: "A highly dense, structured single-column layout optimized for engineering roles.",
    badge: "Precision",
    component: PrecisionTemplate,
  },
  {
    id: "modern-minimal",
    name: "Modern Minimal",
    description: "Clean, contemporary, and restrained. Sleek single-column layout with subtle dividers and text-first skills.",
    badge: "Clean",
    component: ModernMinimalTemplate,
  },
  {
    id: "compact-professional",
    name: "Compact Professional",
    description: "Maximum space efficiency without compromising readability. Dense corporate layout ideal for rich histories.",
    badge: "Dense",
    component: CompactProfessionalTemplate,
  },
  {
    id: "structured-professional",
    name: "Structured Professional",
    description: "Formal, polished corporate hierarchy featuring full-width section bands and executive typography.",
    badge: "Executive",
    component: StructuredProfessionalTemplate,
  },
  {
    id: "technical-modern",
    name: "Technical Modern",
    description: "Engineered for technical professionals with crisp teal accents, prominent project hierarchy, and clear skill streams.",
    badge: "Technical",
    component: TechnicalModernTemplate,
  },
];

export const templateRegistry = Object.fromEntries(
  RESUME_TEMPLATES.map((t) => [t.id, t])
);

export const DEFAULT_TEMPLATE_ID = "classic";

/**
 * Retrieve a template definition by its unique identifier.
 * Falls back safely to 'classic' if the ID is invalid, missing, or unrecognized.
 *
 * @param {string} [templateId]
 * @returns {typeof RESUME_TEMPLATES[0]}
 */
export function getResumeTemplate(templateId) {
  if (!templateId || typeof templateId !== "string") {
    return RESUME_TEMPLATES[0];
  }

  const normalized = templateId.toLowerCase().trim();
  const matched = RESUME_TEMPLATES.find((t) => t.id === normalized);

  return matched || RESUME_TEMPLATES[0];
}
