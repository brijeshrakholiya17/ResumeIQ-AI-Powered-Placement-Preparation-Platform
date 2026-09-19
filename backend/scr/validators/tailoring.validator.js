import { z } from "zod"

/**
 * Validates the request body for resume tailoring.
 * - jobDescription is required (min 50 characters to ensure meaningful JD).
 * - jobTitle and companyName are optional metadata.
 */
export const tailorBodySchema = z.object({
    jobDescription: z
        .string()
        .min(50, "Job description must be at least 50 characters")
        .max(15000, "Job description must be at most 15000 characters"),
    jobTitle: z
        .string()
        .max(150, "Job title must be at most 150 characters")
        .optional()
        .default(""),
    companyName: z
        .string()
        .max(150, "Company name must be at most 150 characters")
        .optional()
        .default("")
})
