import { z } from "zod"

/**
 * Zod schema for Gemini structured output — resume tailoring.
 * Defines the shape of the AI response when comparing a resume to a JD.
 */
export const tailoringSchema = z.object({
    matchScore: z.number().min(0).max(100),
    keywordsMatched: z.array(z.string()),
    keywordsMissing: z.array(z.string()),
    tailoredSummary: z.string(),
    tailoredSkills: z.array(z.string()),
    tailoredExperience: z.array(
        z.object({
            original: z.string(),
            tailored: z.string(),
            rationale: z.string()
        })
    ),
    tailoredProjects: z.array(
        z.object({
            original: z.string(),
            tailored: z.string(),
            rationale: z.string()
        })
    ),
    recommendation: z.string()
})

/**
 * Build the prompt for Gemini to tailor a resume against a job description.
 * Acts as a career coach and ATS optimization specialist.
 */
export function getTailoringPrompt(rawText, jobDescription) {
    return `You are an expert career coach, ATS optimization specialist, and professional resume writer. Your task is to tailor the following resume to match the given job description as closely as possible while remaining truthful and authentic.

## Your Objectives
1. Analyze the job description to identify key requirements, skills, and keywords.
2. Compare the resume against the JD to find matches and gaps.
3. Rewrite resume sections to better align with the JD without fabricating experience.

## Match Score
- matchScore: A score from 0 to 100 indicating how well the resume matches the JD after tailoring recommendations are applied.

## Keyword Analysis
- keywordsMatched: Keywords and phrases from the JD that are already present in the resume.
- keywordsMissing: Important keywords and phrases from the JD that are missing from the resume and should be incorporated where truthful.

## Tailored Summary
- tailoredSummary: Write a new professional summary (3-4 sentences) for the resume that directly addresses the key requirements in the JD. Use relevant keywords from the JD naturally. This should position the candidate as a strong fit for the role.

## Tailored Skills
- tailoredSkills: A reordered and optimized list of skills from the resume. Prioritize skills mentioned in the JD first, then include remaining relevant skills. You may suggest adding skills if they are implied by the candidate's experience but not explicitly listed. Do NOT invent skills the candidate doesn't have.

## Tailored Experience
- tailoredExperience: For each experience bullet point that can be improved, provide:
  - original: The exact original bullet text from the resume.
  - tailored: A rewritten version that better aligns with the JD. Use relevant keywords, quantify achievements where possible, and follow the XYZ formula (Accomplished X, by doing Y, resulting in Z).
  - rationale: Why this rewrite better matches the JD.

Focus on the 3-6 most impactful bullets that can be improved. Only rewrite bullets where meaningful improvement is possible.

## Tailored Projects
- tailoredProjects: For each project description that can be improved, provide:
  - original: The exact original project description from the resume.
  - tailored: A rewritten version using JD-relevant keywords and emphasizing alignment.
  - rationale: Why this rewrite better matches the JD.

Focus on the 2-4 most relevant projects. Only rewrite where meaningful improvement is possible.

## Recommendation
- recommendation: A 3-5 sentence overall recommendation. Summarize the resume's current alignment with the JD, highlight the most critical gaps, and provide the top 2-3 actionable steps the candidate should take.

## Important Rules
- NEVER fabricate experience, skills, or achievements the candidate doesn't have.
- Rewrite content to better highlight existing qualifications using JD language.
- Be specific and actionable in all suggestions.
- Use natural keyword integration, not keyword stuffing.

---

Resume Text:
---
${rawText}
---

Job Description:
---
${jobDescription}
---`
}
