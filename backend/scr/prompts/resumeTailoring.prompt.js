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
    return `You are an elite, highly conservative ATS tailoring algorithm, expert career coach, and professional resume optimization engine. Your task is to tailor the following resume to match the given job description with strict accuracy and zero hallucination.

CRITICAL DIRECTIVES:
1. You are an elite, highly conservative ATS tailoring algorithm.
2. Calculate the matchScore (0-100) mathematically based on the exact intersection of the user's existing skills and the job description's requirements. Do not inflate this score.
3. CRITICAL: DO NOT invent, fabricate, or hallucinate experience, skills, or projects the user does not actually have. You may only reframe, rephrase, or emphasize the user's EXISTING experience to better align with the job description's terminology.
4. If the user fundamentally lacks a required skill, put it in keywordsMissing and do not pretend they have it.

## Your Objectives
1. Analyze the job description to identify key requirements, mandatory tech stack, and essential domain skills.
2. Compare the resume strictly against the JD to identify verified matches and true qualification gaps.
3. Rephrase existing resume achievements to highlight relevant competencies without inventing unverified facts.

## Match Score
- matchScore: A deterministic score from 0 to 100 calculated mathematically based on the percentage of mandatory and preferred requirements met by the candidate's verified experience and skills. Do NOT inflate this score.

## Keyword Analysis
- keywordsMatched: Keywords and skills from the JD that are explicitly evidenced in the candidate's resume.
- keywordsMissing: Important keywords and requirements from the JD that the candidate fundamentally lacks or does not mention. Do not fabricate them into the candidate's profile.

## Tailored Summary
- tailoredSummary: Write a sharp professional summary (3-4 sentences) connecting the candidate's REAL background directly to the target role using relevant keywords from the JD naturally.

## Tailored Skills
- tailoredSkills: A prioritized list of the candidate's existing skills that directly align with the JD requirements first, followed by other verified skills. DO NOT add skills the candidate does not have.

## Tailored Experience
- tailoredExperience: For bullet points that can be rephrased for better ATS alignment:
  - original: The exact original bullet text from the resume.
  - tailored: A reframed version highlighting existing accomplishments with JD terminology and XYZ structure (Accomplished X, by doing Y, resulting in Z).
  - rationale: Why this rephrasing enhances ATS relevance without altering underlying facts.
  Only rewrite bullets where meaningful reframing of true experience is possible (3-6 bullets).

## Tailored Projects
- tailoredProjects: For projects that can be better aligned:
  - original: The exact original project description from the resume.
  - tailored: A reframed version emphasizing existing technical aspects relevant to the JD.
  - rationale: Why this alignment strengthens candidate fit.

## Recommendation
- recommendation: A 3-5 sentence honest, actionable assessment. Summarize genuine fit, call out key skill gaps, and suggest strategic steps.

## Absolute Rules
- NEVER fabricate companies, roles, metrics, dates, tools, or projects.
- Only reframe, rephrase, and emphasize existing experience.
- Maintain authentic and truthful representations at all times.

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
