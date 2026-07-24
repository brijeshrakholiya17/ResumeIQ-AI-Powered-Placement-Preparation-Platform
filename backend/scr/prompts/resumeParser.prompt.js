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
            company: z.string(),
            role: z.string(),
            location: z.string().optional().default(""),
            period: z.string().optional().default(""),
            bullets: z.array(z.string()).optional().default([])
        })
    ).optional().default([]),
    education: z.array(
        z.object({
            degree: z.string(),
            school: z.string(),
            location: z.string().optional().default(""),
            period: z.string().optional().default(""),
            details: z.string().optional().default("")
        })
    ).optional().default([]),
    skills: z.array(z.string()).optional().default([]),
    projects: z.array(
        z.object({
            name: z.string(),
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
            name: z.string(),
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
    return `You are an expert resume parser. Extract all information from the following resume text and return it as structured JSON.

Rules:
- Extract every piece of information available in the resume.
- If a field is not found, leave it as an empty string or empty array.
- For basics.links, extract LinkedIn, GitHub, portfolio, and any other URLs with descriptive labels (e.g., "LinkedIn", "GitHub", "Portfolio").
- For skills, return a flat array of individual skill strings (e.g., ["JavaScript", "React", "Node.js", "MongoDB"]).
- For experience bullets, preserve the original wording as closely as possible.
- For period fields, use the format as found in the resume (e.g., "Jan 2023 - Present", "2021 - 2023").
- For project links, extract any demo/repo URLs with labels.
- Do NOT fabricate or infer information that is not explicitly stated in the resume.

Resume Text:
---
${rawText}
---`
}
