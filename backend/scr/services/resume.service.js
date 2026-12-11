import { PDFParse } from "pdf-parse"
import { z } from "zod"
import llm from "../lib/llm.js"
import env from "../config/env.js"
import Resume from "../models/Resume.js"
import ResumeVersion from "../models/ResumeVersion.js"
import ApiError from "../utils/ApiError.js"
import { retryLlm } from "../utils/retryLlm.js"
import { parseLlmJson } from "../utils/parseLlmJson.js"
import {
    resumeParserSchema,
    getResumeParserPrompt
} from "../prompts/resumeParser.prompt.js"

/**
 * Extract raw text from a PDF buffer.
 */
async function extractText(pdfBuffer) {
    try {
        const parser = new PDFParse({ data: pdfBuffer })
        await parser.load()
        const result = await parser.getText()
        const rawText = result?.text?.trim()

        if (!rawText || rawText.length < 50) {
            throw ApiError.badRequest(
                "Could not extract meaningful text from the PDF. Make sure it is not a scanned image."
            )
        }

        // Sanitize raw text to help the LLM understand layout and fix spacing issues
        let sanitizedText = rawText
            .replace(/\u0000/g, '') // Remove null bytes
            .replace(/([a-z])([A-Z])/g, '$1 $2') // Fix mashed camelCase words (e.g., "ReactNode" -> "React Node")
            .replace(/([a-zA-Z])(\d)/g, '$1 $2') // Fix letter-number mashing
            .replace(/[\r\n]+/g, '\n') // Normalize newlines
            .replace(/[^\x20-\x7E\n]/g, ' ') // Replace weird hidden characters with spaces
            .trim();

        return sanitizedText
    } catch (error) {
        if (error instanceof ApiError) throw error
        console.error("pdf-parse error:", error)
        throw ApiError.badRequest("Failed to parse PDF file")
    }
}

/**
 * Send raw resume text to the LLM and get structured parsed data.
 * Uses OpenAI-compatible chat completions with JSON response format.
 */
async function parseWithGemini(rawText) {
    try {
        if (!env.llmApiKey) {
            throw new Error("LLM_API_KEY is not configured")
        }
        const schema = z.toJSONSchema(resumeParserSchema)
        const prompt = getResumeParserPrompt(rawText)

        const response = await retryLlm(() => llm.chat.completions.create({
            model: env.llmModel,
            messages: [
                {
                    role: "system",
                    content: `You are a resume parser. Return ONLY valid JSON matching this schema:\n${JSON.stringify(schema, null, 2)}`
                },
                {
                    role: "user",
                    content: typeof prompt === "string" ? prompt : JSON.stringify(prompt)
                }
            ],
            response_format: { type: "json_object" }
        }))

        return parseLlmJson(response.choices[0]?.message?.content, resumeParserSchema)
    } catch (error) {
        console.error("LLM parsing error:", error?.message || error)
        throw ApiError.internal("AI failed to parse the resume. Please try again.")
    }
}

/**
 * Create a new resume and its first version (V1).
 */
async function createResume({ userId, fileName, rawText, parsedSections }) {
    // Derive title from parsed name or fileName
    const title = parsedSections.basics?.name || fileName.replace(/\.pdf$/i, "")

    // Create the resume shell
    const resume = await Resume.create({
        userId,
        title,
        latestVersionNumber: 1
    })

    // Create V1
    const version = await ResumeVersion.create({
        resumeId: resume._id,
        versionNumber: 1,
        label: "Initial upload",
        rawText,
        parsedSections,
        sourceType: "upload"
    })

    // Link current version
    resume.currentVersionId = version._id
    await resume.save()

    return { resume, version }
}

/**
 * Get all resumes for a user (lightweight).
 */
async function getUserResumes(userId) {
    return Resume.find({ userId })
        .populate({
            path: "currentVersionId",
            select: "parsedSections.basics parsedSections.skills parsedSections.experience.role versionNumber"
        })
        .sort({ updatedAt: -1 })
        .lean()
}

/**
 * Get a single resume with its current version populated.
 */
async function getResumeById(resumeId, userId) {
    const resume = await Resume.findOne({ _id: resumeId, userId })
        .populate("currentVersionId")
        .lean()

    if (!resume) {
        throw ApiError.notFound("Resume not found")
    }
    return resume
}

/**
 * Delete a resume and all its versions.
 */
async function deleteResume(resumeId, userId) {
    const resume = await Resume.findOneAndDelete({ _id: resumeId, userId })
    if (!resume) {
        throw ApiError.notFound("Resume not found")
    }

    await ResumeVersion.deleteMany({ resumeId })
    return resume
}

export default {
    extractText,
    parseWithGemini,
    createResume,
    getUserResumes,
    getResumeById,
    deleteResume
}
