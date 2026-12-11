import { z } from "zod"
import llm from "../lib/llm.js"
import { zodToJsonSchema } from "zod-to-json-schema"
import env from "../config/env.js"
import Tailoring from "../models/Tailoring.js"
import Resume from "../models/Resume.js"
import ResumeVersion from "../models/ResumeVersion.js"
import ApiError from "../utils/ApiError.js"
import { retryLlm } from "../utils/retryLlm.js"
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

    // Verify ownership via parent Resume
    const resume = await Resume.findById(version.resumeId).lean()
    if (!resume || resume.userId.toString() !== userId.toString()) {
        throw ApiError.forbidden("You do not have permission to access this resume version")
    }

    if (!version.rawText) {
        throw ApiError.badRequest("Resume version has no text to tailor")
    }

    // Call LLM with structured output
    let result
    try {
        const schema = zodToJsonSchema(tailoringSchema, { name: "ResumeTailoring" })
        const prompt = getTailoringPrompt(version.rawText, jobDescription)

        const response = await retryLlm(() => llm.chat.completions.create({
            model: env.llmModel,
            temperature: 0,
            messages: [
                {
                    role: "system",
                    content: `You are a professional resume tailoring assistant. Return ONLY valid JSON matching this schema:\n${JSON.stringify(schema, null, 2)}`
                },
                {
                    role: "user",
                    content: typeof prompt === "string" ? prompt : JSON.stringify(prompt)
                }
            ],
            response_format: { type: "json_object" }
        }))

        const parsed = JSON.parse(response.choices[0].message.content)
        result = {
            data: tailoringSchema.parse(parsed),
            promptTokens: response.usage?.prompt_tokens || 0,
            responseTokens: response.usage?.completion_tokens || 0
        }
    } catch (error) {
        console.error("LLM tailoring error:", error)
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
        model: env.llmModel,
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
