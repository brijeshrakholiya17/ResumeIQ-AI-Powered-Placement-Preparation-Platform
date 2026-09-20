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

    return `You are an expert resume reviewer, senior technical recruiter, and ATS (Applicant Tracking System) specialist. Analyze the following resume and provide a comprehensive evaluation.${targetRoleText}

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

## Scoring Rules
- atsScore: Overall score from 0 to 100.
- scoreBreakdown: Four categories, each scored 0-25. The sum of all four MUST equal atsScore.
  - keywords: How well the resume uses relevant industry keywords and technical terms.
  - formatting: Structure, readability, section organization, and ATS-friendliness.
  - impact: How effectively achievements and contributions are quantified and demonstrated.
  - clarity: How clearly and concisely information is presented.

## Issues
Identify problems with the resume. Use field names: "title", "severity" (must be "low", "medium", or "high"), "explanation", "fix".
Focus on: missing quantified metrics, weak action verbs, vague descriptions, formatting inconsistencies, missing sections, ATS compatibility issues.

## Strengths
Identify what the resume does well. Use field names: "title", "evidence" (a specific example or quote from the resume).

## Bullet Rewrites
For weak or vague bullet points, provide improved versions. Use field names: "section" (e.g. "experience"), "original" (exact original text), "rewritten" (improved version using XYZ formula), "rationale".
Rewrite at least 3-5 bullets. Focus on the weakest ones first.

## Keywords
- keywordsPresent: flat array of keyword strings found in the resume.
- keywordsMissing: flat array of keyword strings that should be added.

## Summary
Write a 2-3 sentence overall assessment of the resume quality and top recommendations.

Resume Text:
---
${rawText}
---`
}
