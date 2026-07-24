import { PDFParse } from "pdf-parse"
import { z } from "zod"
import ai from "../lib/gemini.js"
import env from "../config/env.js"
import Resume from "../models/Resume.js"
import ResumeVersion from "../models/ResumeVersion.js"
import ApiError from "../utils/ApiError.js"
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
        const text = result?.text?.trim()

        if (!text || text.length < 50) {
            throw ApiError.badRequest(
                "Could not extract meaningful text from the PDF. Make sure it is not a scanned image."
            )
        }

        return text
    } catch (error) {
        if (error instanceof ApiError) throw error
        console.error("pdf-parse error:", error)
        throw ApiError.badRequest("Failed to parse PDF file")
    }
}

/**
 * Send raw resume text to Gemini and get structured parsed data.
 * Uses Gemini structured output with Zod-derived JSON schema.
 */
async function parseWithGemini(rawText) {
    try {
        const response = await ai.models.generateContent({
            model: env.geminiModel,
            contents: getResumeParserPrompt(rawText),
            config: {
                responseMimeType: "application/json",
                responseSchema: z.toJSONSchema(resumeParserSchema)
            }
        })

        const parsed = JSON.parse(response.text)
        return resumeParserSchema.parse(parsed)
    } catch (error) {
        console.error("Gemini parsing error:", error)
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
