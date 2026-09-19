import asyncHandler from "../utils/asyncHandler.js"
import analysisService from "../services/analysis.service.js"

/**
 * POST /api/analysis/:versionId
 * Trigger AI analysis on a resume version
 */
export const analyze = asyncHandler(async (req, res) => {
    const analysis = await analysisService.analyzeResume(
        req.params.versionId,
        req.user._id,
        req.body.targetRole
    )

    res.status(201).json({
        message: "Resume analyzed successfully",
        analysis
    })
})

/**
 * GET /api/analysis/:id
 * Get a single analysis by ID
 */
export const getOne = asyncHandler(async (req, res) => {
    const analysis = await analysisService.getAnalysis(
        req.params.id,
        req.user._id
    )

    res.status(200).json({ analysis })
})

/**
 * GET /api/analysis/version/:versionId
 * Get the latest analysis for a specific version
 */
export const getByVersion = asyncHandler(async (req, res) => {
    const analysis = await analysisService.getAnalysisByVersion(
        req.params.versionId,
        req.user._id
    )

    res.status(200).json({ analysis })
})

/**
 * GET /api/analysis/resume/:resumeId
 * List all analyses for a resume (lightweight)
 */
export const history = asyncHandler(async (req, res) => {
    const analyses = await analysisService.getAnalysisHistory(
        req.params.resumeId,
        req.user._id
    )

    res.status(200).json({
        count: analyses.length,
        analyses
    })
})
