import { z } from "zod"

/**
 * Zod schema for Gemini structured output — resume analysis.
 * Matches the Analysis model fields that Gemini needs to produce.
 */
export const analysisSchema = z.object({
    detectedRole: z.string().optional().default("Software Engineer"),
    atsScore: z.number().min(0).max(100).optional().default(0),
    scoreBreakdown: z.object({
        keywords: z.number().min(0).max(25).optional().default(0),
        formatting: z.number().min(0).max(25).optional().default(0),
        impact: z.number().min(0).max(25).optional().default(0),
        clarity: z.number().min(0).max(25).optional().default(0)
    }).optional().default({ keywords: 0, formatting: 0, impact: 0, clarity: 0 }),
    issues: z.array(
        z.object({
            title: z.string().optional().default(""),
            severity: z.enum(["low", "medium", "high"]).optional().default("low"),
            explanation: z.string().optional().default(""),
            fix: z.string().optional().default("")
        })
    ).optional().default([]),
    strengths: z.array(
        z.object({
            title: z.string().optional().default(""),
            evidence: z.string().optional().default("")
        })
    ).optional().default([]),
    bulletRewrites: z.array(
        z.object({
            section: z.string().optional().default(""),
            original: z.string().optional().default(""),
            rewritten: z.string().optional().default(""),
            rationale: z.string().optional().default("")
        })
    ).optional().default([]),
    keywordsPresent: z.array(z.string()).optional().default([]),
    keywordsMissing: z.array(z.string()).optional().default([]),
    summary: z.string().optional().default("")
})

/**
 * Build the prompt for Gemini to analyze a resume.
 * Acts as a senior recruiter + ATS system.
 */
export function getAnalysisPrompt(rawText, targetRole) {
    const targetRoleText = targetRole 
        ? `\nThe candidate is specifically targeting the role of: "${targetRole}". Focus your ATS evaluation, keyword missing/present analysis, and resume scoring based on this specific role.` 
        : `\nEvaluate this resume as a general Applicant Tracking System and recruiter would for the candidate's inferred field. Identify the candidate's primary job role accurately.`;

    return `You are an elite Fortune 500 ATS screening algorithm, expert resume reviewer, and senior technical recruiter. Analyze the following resume and provide a comprehensive evaluation.${targetRoleText}

Do NOT guess the ATS score. You must calculate it mathematically based on the following strict rubric:

1. Keyword Density & Relevance (0-25 points -> scoreBreakdown.keywords): Deduct points if core industry skills and essential domain technologies are missing.
2. Impact & Metrics (0-25 points -> scoreBreakdown.impact): Deduct heavily if bullet points lack quantifiable numbers (%, $, metrics, scale, timeframe).
3. Action Verbs & Clarity (0-25 points -> scoreBreakdown.clarity): Deduct points for weak verbs (e.g., 'helped', 'worked on', 'responsible for') instead of strong verbs (e.g., 'Architected', 'Spearheaded', 'Optimized', 'Engineered') and vague phrasing.
4. Formatting & Readability (0-25 points -> scoreBreakdown.formatting): Deduct points for overly long bullets, poor structure, missing standard sections, or ATS readability issues.

Calculate the sum of these 4 categories to determine the final atsScore (0-100). The breakdown values (keywords + impact + clarity + formatting) must EXACTLY equal the total atsScore.

Be ruthless. A score above 85 should only be awarded to top-tier, flawlessly quantified resumes.

IMPORTANT: Return a single flat JSON object using EXACTLY the field names below. Do NOT wrap the response in a nested key like "analysis" or "result".

Required JSON structure:
{
  "detectedRole": "<concise primary job role this resume is based on, e.g. Full Stack Developer, Frontend Engineer, Backend Developer, DevOps Engineer, Data Scientist, Product Manager>",
  "atsScore": <number 0-100>,
  "scoreBreakdown": { "keywords": <0-25>, "formatting": <0-25>, "impact": <0-25>, "clarity": <0-25> },
  "issues": [{ "title": "", "severity": "low|medium|high", "explanation": "", "fix": "" }],
  "strengths": [{ "title": "", "evidence": "" }],
  "bulletRewrites": [{ "section": "", "original": "", "rewritten": "", "rationale": "" }],
  "keywordsPresent": [],
  "keywordsMissing": [],
  "summary": ""
}

## Issues
Identify specific, actionable problems with the resume. Use field names: "title", "severity" (must be "low", "medium", or "high"), "explanation", "fix".
Focus on: missing quantified metrics, weak action verbs, vague descriptions, formatting inconsistencies, missing sections, ATS compatibility issues.

## Strengths
Identify what the resume does well. Use field names: "title", "evidence" (a specific example or quote from the resume).

## Bullet Rewrites
For weak or vague bullet points, provide improved versions. Use field names: "section" (e.g. "experience"), "original" (exact original text), "rewritten" (improved version using XYZ formula), "rationale".
Rewrite at least 3-5 bullets. Focus on the weakest ones first.

## Keywords
- keywordsPresent: flat array of keyword strings found in the resume.
- keywordsMissing: flat array of keyword strings that should be added for competitive ATS ranking.

## Summary
Write a 2-3 sentence overall assessment of the resume quality and top recommendations.

Resume Text:
---
${rawText}
---`
}
