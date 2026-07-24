import { z } from "zod"

/**
 * Zod schema for Gemini structured output — resume analysis.
 * Matches the Analysis model fields that Gemini needs to produce.
 */
export const analysisSchema = z.object({
    atsScore: z.number().min(0).max(100),
    scoreBreakdown: z.object({
        keywords: z.number().min(0).max(25),
        formatting: z.number().min(0).max(25),
        impact: z.number().min(0).max(25),
        clarity: z.number().min(0).max(25)
    }),
    issues: z.array(
        z.object({
            title: z.string(),
            severity: z.enum(["low", "medium", "high"]),
            explanation: z.string(),
            fix: z.string()
        })
    ),
    strengths: z.array(
        z.object({
            title: z.string(),
            evidence: z.string()
        })
    ),
    bulletRewrites: z.array(
        z.object({
            section: z.string(),
            original: z.string(),
            rewritten: z.string(),
            rationale: z.string()
        })
    ),
    keywordsPresent: z.array(z.string()),
    keywordsMissing: z.array(z.string()),
    summary: z.string()
})

/**
 * Build the prompt for Gemini to analyze a resume.
 * Acts as a senior recruiter + ATS system.
 */
export function getAnalysisPrompt(rawText, targetRole) {
    const targetRoleText = targetRole 
        ? `\nThe candidate is specifically targeting the role of: "${targetRole}". Focus your ATS evaluation, keyword missing/present analysis, and resume scoring based on this specific role.` 
        : `\nEvaluate this resume as a general Applicant Tracking System and recruiter would for the candidate's inferred field.`;

    return `You are an expert resume reviewer, senior technical recruiter, and ATS (Applicant Tracking System) specialist. Analyze the following resume and provide a comprehensive evaluation.${targetRoleText}

## Scoring Rules
- atsScore: Overall score from 0 to 100.
- scoreBreakdown: Four categories, each scored 0-25. The sum of all four MUST equal atsScore.
  - keywords: How well the resume uses relevant industry keywords and technical terms.
  - formatting: Structure, readability, section organization, and ATS-friendliness.
  - impact: How effectively achievements and contributions are quantified and demonstrated.
  - clarity: How clearly and concisely information is presented.

## Issues
Identify problems with the resume. Each issue must have:
- title: A short label for the issue.
- severity: "low", "medium", or "high".
- explanation: Why this is a problem.
- fix: A specific, actionable suggestion to fix it.

Focus on: missing quantified metrics, weak action verbs, vague descriptions, formatting inconsistencies, missing sections, ATS compatibility issues.

## Strengths
Identify what the resume does well. Each strength must have:
- title: A short label.
- evidence: A specific example or quote from the resume that demonstrates this strength.

## Bullet Rewrites
For weak or vague bullet points, provide improved versions:
- section: Which section the bullet is from (e.g., "experience", "projects").
- original: The exact original bullet text.
- rewritten: An improved version using strong action verbs, quantified metrics where possible, and the XYZ formula (Accomplished X, by doing Y, resulting in Z).
- rationale: Why the rewrite is better.

Rewrite at least 3-5 bullets. Focus on the weakest ones first.

## Keywords
- keywordsPresent: Technical and industry keywords found in the resume.
- keywordsMissing: Important keywords that are missing and should be added for the candidate's field.

## Summary
Write a 2-3 sentence overall assessment of the resume quality and top recommendations.

Resume Text:
---
${rawText}
---`
}
