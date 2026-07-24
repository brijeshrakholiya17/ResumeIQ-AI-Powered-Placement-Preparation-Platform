import { z } from "zod"
import ai from "../lib/gemini.js"
import env from "../config/env.js"
import Analysis from "../models/Analysis.js"
import ResumeVersion from "../models/ResumeVersion.js"
import ApiError from "../utils/ApiError.js"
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

    if (!version.rawText) {
        throw ApiError.badRequest("Resume version has no text to analyze")
    }

    // Call Gemini with structured output
    let result
    try {
        const response = await ai.models.generateContent({
            model: env.geminiModel,
            contents: getAnalysisPrompt(version.rawText, targetRole),
            config: {
                responseMimeType: "application/json",
                responseSchema: z.toJSONSchema(analysisSchema)
            }
        })

        const parsed = JSON.parse(response.text)
        result = {
            data: analysisSchema.parse(parsed),
            promptTokens: response.usageMetadata?.promptTokenCount || 0,
            responseTokens: response.usageMetadata?.candidatesTokenCount || 0
        }
    } catch (error) {
        console.error("Gemini analysis error:", error)
        throw ApiError.internal("AI failed to analyze the resume. Please try again.")
    }

    // Save analysis
    const analysis = await Analysis.create({
        userId,
        resumeId: version.resumeId,
        versionId,
        targetRole,
        atsScore: result.data.atsScore,
        scoreBreakdown: result.data.scoreBreakdown,
        issues: result.data.issues,
        strengths: result.data.strengths,
        bulletRewrites: result.data.bulletRewrites,
        keywordsPresent: result.data.keywordsPresent,
        keywordsMissing: result.data.keywordsMissing,
        summary: result.data.summary,
        model: env.geminiModel,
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
