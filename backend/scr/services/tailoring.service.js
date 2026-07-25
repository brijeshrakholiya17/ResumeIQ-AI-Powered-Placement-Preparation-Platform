import { z } from "zod"
import ai from "../lib/gemini.js"
import env from "../config/env.js"
import Tailoring from "../models/Tailoring.js"
import ResumeVersion from "../models/ResumeVersion.js"
import ApiError from "../utils/ApiError.js"
import {
    tailoringSchema,
    getTailoringPrompt
} from "../prompts/resumeTailoring.prompt.js"

/**
 * Tailor a resume version against a job description using Gemini.
 * Saves the Tailoring doc and returns it.
 */
async function tailorResume(versionId, userId, { jobDescription, jobTitle, companyName }) {
    // Load the resume version
    const version = await ResumeVersion.findById(versionId).lean()
    if (!version) {
        throw ApiError.notFound("Resume version not found")
    }

    if (!version.rawText) {
        throw ApiError.badRequest("Resume version has no text to tailor")
    }

    // Call Gemini with structured output
    let result
    try {
        const response = await ai.models.generateContent({
            model: env.geminiModel,
            contents: getTailoringPrompt(version.rawText, jobDescription),
            config: {
                responseMimeType: "application/json",
                responseSchema: z.toJSONSchema(tailoringSchema)
            }
        })

        const parsed = JSON.parse(response.text)
        result = {
            data: tailoringSchema.parse(parsed),
            promptTokens: response.usageMetadata?.promptTokenCount || 0,
            responseTokens: response.usageMetadata?.candidatesTokenCount || 0
        }
    } catch (error) {
        console.error("Gemini tailoring error:", error)
        throw ApiError.internal("AI failed to tailor the resume. Please try again.")
    }

    // Save tailoring
    const tailoring = await Tailoring.create({
        userId,
        resumeId: version.resumeId,
        versionId,
        jobTitle,
        companyName,
        jobDescription,
        matchScore: result.data.matchScore,
        keywordsMatched: result.data.keywordsMatched,
        keywordsMissing: result.data.keywordsMissing,
        tailoredSummary: result.data.tailoredSummary,
        tailoredSkills: result.data.tailoredSkills,
        tailoredExperience: result.data.tailoredExperience,
        tailoredProjects: result.data.tailoredProjects,
        recommendation: result.data.recommendation,
        model: env.geminiModel,
        promptTokens: result.promptTokens,
        responseTokens: result.responseTokens
    })

    return tailoring
}

/**
 * Get a single tailoring by ID.
 */
async function getTailoring(tailoringId, userId) {
    const tailoring = await Tailoring.findOne({ _id: tailoringId, userId }).lean()
    if (!tailoring) {
        throw ApiError.notFound("Tailoring not found")
    }
    return tailoring
}

/**
 * List all tailorings for a resume (lightweight — excludes heavy fields).
 */
async function getTailoringsByResume(resumeId, userId) {
    return Tailoring.find({ resumeId, userId })
        .select("-tailoredExperience -tailoredProjects -keywordsMatched -keywordsMissing -jobDescription")
        .sort({ createdAt: -1 })
        .lean()
}

/**
 * Delete a tailoring record.
 */
async function deleteTailoring(tailoringId, userId) {
    const tailoring = await Tailoring.findOneAndDelete({ _id: tailoringId, userId })
    if (!tailoring) {
        throw ApiError.notFound("Tailoring not found")
    }
    return tailoring
}

export default {
    tailorResume,
    getTailoring,
    getTailoringsByResume,
    deleteTailoring
}
