import { z } from "zod"
import llm from "../lib/llm.js"
import { zodToJsonSchema } from "zod-to-json-schema"
import env from "../config/env.js"
import Analysis from "../models/Analysis.js"
import Resume from "../models/Resume.js"
import ResumeVersion from "../models/ResumeVersion.js"
import ApiError from "../utils/ApiError.js"
import { retryLlm } from "../utils/retryLlm.js"
import {
    analysisSchema,
    getAnalysisPrompt
} from "../prompts/resumeAnalysis.prompt.js"

/**
 * Analyze a resume version using Gemini.
 * Saves the Analysis doc and links it to the ResumeVersion.
 */
async function analyzeResume(versionId, userId, targetRole) {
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
        throw ApiError.badRequest("Resume version has no text to analyze")
    }

    // Call LLM with structured output
    let result
    try {
        const schema = zodToJsonSchema(analysisSchema, { name: "ResumeAnalysis" })
        const prompt = getAnalysisPrompt(version.rawText, targetRole)

        const response = await retryLlm(() => llm.chat.completions.create({
            model: env.llmModel,
            temperature: 0,
            messages: [
                {
                    role: "system",
                    content: `You are a professional resume analyst. Return ONLY valid JSON matching this schema:\n${JSON.stringify(schema, null, 2)}`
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
            data: analysisSchema.parse(parsed),
            promptTokens: response.usage?.prompt_tokens || 0,
            responseTokens: response.usage?.completion_tokens || 0
        }
    } catch (error) {
        console.error("LLM analysis error:", error)
        throw ApiError.internal("AI failed to analyze the resume. Please try again.")
    }

    const detectedRole = result.data.detectedRole || "Software Engineer"
    const resolvedTargetRole = targetRole || detectedRole

    // Save analysis
    const analysis = await Analysis.create({
        userId,
        resumeId: version.resumeId,
        versionId,
        targetRole: resolvedTargetRole,
        detectedRole,
        atsScore: result.data.atsScore,
        scoreBreakdown: result.data.scoreBreakdown,
        issues: result.data.issues,
        strengths: result.data.strengths,
        bulletRewrites: result.data.bulletRewrites,
        keywordsPresent: result.data.keywordsPresent,
        keywordsMissing: result.data.keywordsMissing,
        summary: result.data.summary,
        model: env.llmModel,
        promptTokens: result.promptTokens,
        responseTokens: result.responseTokens
    })

    // Update latestAnalysisId on the version
    await ResumeVersion.findByIdAndUpdate(versionId, {
        latestAnalysisId: analysis._id
    })

    return analysis
}

/**
 * Get a single analysis by ID.
 */
async function getAnalysis(analysisId, userId) {
    const analysis = await Analysis.findOne({ _id: analysisId, userId }).lean()
    if (!analysis) {
        throw ApiError.notFound("Analysis not found")
    }
    return analysis
}

/**
 * Get the latest analysis for a specific version.
 */
async function getAnalysisByVersion(versionId, userId) {
    const analysis = await Analysis.findOne({ versionId, userId })
        .sort({ createdAt: -1 })
        .lean()

    if (!analysis) {
        throw ApiError.notFound("No analysis found for this version")
    }
    return analysis
}

/**
 * List all analyses across versions of a resume.
 */
async function getAnalysisHistory(resumeId, userId) {
    return Analysis.find({ resumeId, userId })
        .select("-issues -strengths -bulletRewrites -keywordsPresent -keywordsMissing")
        .sort({ createdAt: -1 })
        .lean()
}

export default {
    analyzeResume,
    getAnalysis,
    getAnalysisByVersion,
    getAnalysisHistory
}
