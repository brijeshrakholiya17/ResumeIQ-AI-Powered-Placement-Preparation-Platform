import asyncHandler from "../utils/asyncHandler.js"
import versionService from "../services/version.service.js"
import ApiError from "../utils/ApiError.js"

/**
 * POST /api/resumes/apply-rewrites
 * Apply selected rewrites from an analysis → create new version
 */
export const applyRewrites = asyncHandler(async (req, res) => {
    const resumeId = req.params.resumeId || req.body.resumeId
    const { versionId, analysisId, rewriteIds } = req.body

    if (!resumeId) {
        throw ApiError.badRequest("resumeId is required in parameters or body")
    }
    if (!analysisId) {
        throw ApiError.badRequest("analysisId is required in body")
    }

    const newVersion = await versionService.applyRewrites({
        resumeId,
        versionId,
        analysisId,
        rewriteIds,
        userId: req.user._id
    })

    res.status(201).json({
        message: "Rewrites applied successfully",
        version: newVersion
    })
})

/**
 * GET /api/resumes/:resumeId/diff?from=<versionId>&to=<versionId>
 * Compare two versions with word-level diff
 */
export const diff = asyncHandler(async (req, res) => {
    const { from, to } = req.query

    if (!from || !to) {
        throw ApiError.badRequest("Query params 'from' and 'to' are required")
    }

    const result = await versionService.diffVersions(
        req.params.resumeId,
        from,
        to,
        req.user._id
    )

    res.status(200).json(result)
})

/**
 * GET /api/resumes/:resumeId/versions
 * List all versions for a resume
 */
export const history = asyncHandler(async (req, res) => {
    const versions = await versionService.getVersionHistory(
        req.params.resumeId,
        req.user._id
    )

    res.status(200).json({
        count: versions.length,
        versions
    })
})

/**
 * GET /api/resumes/versions/:id
 * Get a single version with full detail
 */
export const getOne = asyncHandler(async (req, res) => {
    const version = await versionService.getVersion(
        req.params.id,
        req.user._id
    )

    res.status(200).json({ version })
})
