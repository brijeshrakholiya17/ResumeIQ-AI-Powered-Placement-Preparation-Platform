import { Check } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { RESUME_TEMPLATES, DEFAULT_TEMPLATE_ID } from "./resumeTemplateRegistry";

/**
 * ResumeTemplateSelector
 *
 * Interactive, accessible UI component for selecting between available resume export templates.
 * Derives its options directly from `resumeTemplateRegistry.js`.
 *
 * @param {Object} props
 * @param {string} [props.value] - Selected template ID
 * @param {Function} [props.onChange] - Callback when template selection changes
 * @param {string} [props.selectedTemplate] - Alias for value
 * @param {Function} [props.onSelect] - Alias for onChange
 * @param {Array} [props.templates=RESUME_TEMPLATES] - List of registered templates
 */
export function ResumeTemplateSelector({
  value,
  onChange,
  selectedTemplate,
  onSelect,
  templates = RESUME_TEMPLATES,
}) {
  const activeId = value || selectedTemplate || DEFAULT_TEMPLATE_ID;
  const handleChange = onChange || onSelect || (() => {});

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[var(--ink)]">Choose Resume Design</h3>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            Select a professionally formatted ATS-ready template for preview and download.
          </p>
        </div>
      </div>

      <div
        role="radiogroup"
        aria-label="Resume templates"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
      >
        {templates.map((template) => {
          const isSelected = template.id === activeId;

          return (
            <button
              key={template.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${template.name} template: ${template.description}`}
              onClick={() => handleChange(template.id)}
              className={cn(
                "relative flex flex-col justify-between text-left p-3.5 rounded-2xl border transition-all cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                isSelected
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] shadow-xs ring-1 ring-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--surface-1)] hover:bg-[var(--surface-2)] hover:border-[var(--ink-muted)]/30"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="font-semibold text-xs sm:text-sm text-[var(--ink)] truncate">
                    {template.name}
                  </span>
                  {isSelected ? (
                    <span className="flex items-center justify-center w-4 h-4 rounded-full bg-[var(--accent)] text-white shrink-0">
                      <Check size={11} strokeWidth={3} />
                    </span>
                  ) : template.badge ? (
                    <Badge tone="neutral" className="text-[10px] px-1.5 py-0.5 shrink-0">
                      {template.badge}
                    </Badge>
                  ) : null}
                </div>

                <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed line-clamp-3">
                  {template.description}
                </p>
              </div>

              {isSelected && template.badge && (
                <div className="mt-2.5 pt-2 border-t border-[var(--accent)]/20 flex items-center justify-between text-[10px] text-[var(--accent-strong)] font-medium">
                  <span>Selected</span>
                  <Badge tone="accent" className="text-[9px] px-1.5 py-0.5">
                    {template.badge}
                  </Badge>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default ResumeTemplateSelector;
