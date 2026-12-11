import { z } from "zod"

/**
 * Zod schema matching the parsedSections structure in ResumeVersion model.
 * Used for Gemini structured output + validation.
 */
export const resumeParserSchema = z.object({
    basics: z.object({
        name: z.string().optional().default(""),
        title: z.string().optional().default(""),
        location: z.string().optional().default(""),
        email: z.string().optional().default(""),
        phone: z.string().optional().default(""),
        links: z.array(
            z.object({
                label: z.string(),
                url: z.string()
            })
        ).optional().default([])
    }),
    experience: z.array(
        z.object({
            company: z.string().optional().default(""),
            role: z.string().optional().default(""),
            location: z.string().optional().default(""),
            period: z.string().optional().default(""),
            bullets: z.array(z.string()).optional().default([])
        })
    ).optional().default([]),
    education: z.array(
        z.object({
            degree: z.string().optional().default(""),
            school: z.string().optional().default(""),
            location: z.string().optional().default(""),
            period: z.string().optional().default(""),
            details: z.string().optional().default("")
        })
    ).optional().default([]),
    skills: z.array(z.string()).optional().default([]),
    projects: z.array(
        z.object({
            name: z.string().optional().default(""),
            description: z.string().optional().default(""),
            tech: z.array(z.string()).optional().default([]),
            links: z.array(
                z.object({
                    label: z.string(),
                    url: z.string()
                })
            ).optional().default([])
        })
    ).optional().default([]),
    certifications: z.array(
        z.object({
            name: z.string().optional().default(""),
            issuer: z.string().optional().default(""),
            year: z.string().optional().default("")
        })
    ).optional().default([]),
    languages: z.array(z.string()).optional().default([]),
    interests: z.array(z.string()).optional().default([])
})

/**
 * Build the prompt for Gemini to parse raw resume text
 * into structured JSON matching the parsedSections schema.
 */
export function getResumeParserPrompt(rawText) {
    return `You are a world-class, lossless ATS extraction engine and expert resume parser. Extract all information from the following resume text and return it as structured JSON.

The input text is extracted from a PDF and may suffer from column-mashing, missing spaces, or out-of-order text. You must logically reconstruct the timeline and context.

EXHAUSTIVE EXTRACTION: Do not summarize, truncate, or omit details. Extract EVERY single skill, technology, framework, and keyword mentioned.

Rules:
- Correct obvious PDF spacing artifacts (e.g., if you see 'J a v a S c r i p t', output 'JavaScript').
- Extract every piece of information available in the resume without omitting anything.
- If a field is not found, use an empty string "" or empty array [].
- Use EXACTLY the field names shown in the JSON structure below — do not rename, omit, or add fields.
- For basics.links, extract LinkedIn, GitHub, portfolio, and any other URLs with descriptive labels (e.g., "LinkedIn", "GitHub", "Portfolio").
- For skills, return a flat array of individual skill strings (e.g., ["JavaScript", "React", "Node.js", "MongoDB"]).
- For experience, use "role" (NOT "title" or "position") for the job title field.
- For education, use "degree" (NOT "qualification") and "school" (NOT "institution" or "university").
- For certifications, always return objects with "name", "issuer", and "year" — never return plain strings.
- For experience bullets, preserve the original wording as closely as possible.
- For period fields, use the format as found in the resume (e.g., "Jan 2023 - Present", "2021 - 2023").
- For project links, extract any demo/repo URLs with labels.
- Do NOT fabricate or infer information that is not explicitly stated in the resume.

Required JSON structure:
{
  "basics": { "name": "", "title": "", "location": "", "email": "", "phone": "", "links": [{ "label": "", "url": "" }] },
  "experience": [{ "company": "", "role": "", "location": "", "period": "", "bullets": [] }],
  "education": [{ "degree": "", "school": "", "location": "", "period": "", "details": "" }],
  "skills": [],
  "projects": [{ "name": "", "description": "", "tech": [], "links": [{ "label": "", "url": "" }] }],
  "certifications": [{ "name": "", "issuer": "", "year": "" }],
  "languages": [],
  "interests": []
}

Resume Text:
---
${rawText}
---`
}
