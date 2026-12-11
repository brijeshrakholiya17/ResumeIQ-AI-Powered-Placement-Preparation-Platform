import { useState } from "react";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import { Download, Loader2, Sparkles, Eye, FileText } from "lucide-react";
import { TailoredResumeDocument } from "@/components/export/TailoredResumeDocument";
import { ResumeTemplateSelector } from "@/components/export/ResumeTemplateSelector";
import { DEFAULT_TEMPLATE_ID, getResumeTemplate } from "@/components/export/resumeTemplateRegistry";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

/**
 * TailoredResumePreview Component
 *
 * Provides a synchronized live PDF preview and export system for tailored resumes.
 * Renders the active template design via @react-pdf/renderer's PDFViewer and provides
 * one-click PDF downloading in the selected template.
 */
export function TailoredResumePreview({
  user,
  version,
  tailoring,
  pdfDocProps,
  pdfFileName,
  selectedTemplate = DEFAULT_TEMPLATE_ID,
  onSelectTemplate,
}) {
  const currentTemplate = getResumeTemplate(selectedTemplate);
  const jobLabel = [tailoring?.jobTitle, tailoring?.companyName].filter(Boolean).join(" · ");

  return (
    <div className="space-y-6">
      {/* ─── Template Selector Card ─── */}
      <Card>
        <CardHeader className="flex-wrap">
          <div>
            <CardTitle className="text-base">Resume Template</CardTitle>
            <CardDescription className="mt-1">
              Select a visual design system for your tailored export
            </CardDescription>
          </div>
          <Badge tone="accent">
            {currentTemplate?.name || "Classic"}
          </Badge>
        </CardHeader>
        <ResumeTemplateSelector
          value={selectedTemplate}
          onChange={onSelectTemplate}
        />
      </Card>

      {/* ─── Action & Download Bar ─── */}
      <div className="flex items-center justify-between px-5 py-3.5 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/20 shadow-sm flex-wrap gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-[var(--accent-strong)] text-white flex items-center justify-center shrink-0">
            <Sparkles size={15} />
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--accent-strong)]">
              {jobLabel ? `Tailored for ${jobLabel}` : "AI-Tailored Resume"}
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              Rendering in {currentTemplate?.name || "Classic"} design
            </p>
          </div>
        </div>

        <PDFDownloadLink
          document={
            <TailoredResumeDocument
              {...pdfDocProps}
              templateId={selectedTemplate}
            />
          }
          fileName={pdfFileName}
        >
          {({ loading }) => (
            <Button variant="accent" size="md" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Preparing…
                </>
              ) : (
                <>
                  <Download size={14} /> Download PDF
                </>
              )}
            </Button>
          )}
        </PDFDownloadLink>
      </div>

      {/* ─── Synchronized Live PDF Viewer ─── */}
      <Card className="p-0 overflow-hidden shadow-card">
        <div className="h-[900px] w-full bg-[var(--surface-2)]">
          <PDFViewer
            width="100%"
            height="100%"
            showToolbar={true}
            className="border-0 rounded-2xl"
          >
            <TailoredResumeDocument
              {...pdfDocProps}
              templateId={selectedTemplate}
            />
          </PDFViewer>
        </div>
      </Card>
    </div>
  );
}

export default TailoredResumePreview;
