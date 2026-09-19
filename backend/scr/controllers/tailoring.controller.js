import asyncHandler from "../utils/asyncHandler.js"
import tailoringService from "../services/tailoring.service.js"

/**
 * POST /api/tailoring/:versionId
 * Tailor a resume version against a job description
 */
export const tailor = asyncHandler(async (req, res) => {
    const tailoring = await tailoringService.tailorResume(
        req.params.versionId,
        req.user._id,
        req.body
    )

    res.status(201).json({
        message: "Resume tailored successfully",
        tailoring
    })
})

/**
 * GET /api/tailoring/:id
 * Get a single tailoring result by ID
 */
export const getOne = asyncHandler(async (req, res) => {
    const tailoring = await tailoringService.getTailoring(
        req.params.id,
        req.user._id
    )

    res.status(200).json({ tailoring })
})

/**
 * GET /api/tailoring/resume/:resumeId
 * List all tailoring history for a resume
 */
export const history = asyncHandler(async (req, res) => {
    const tailorings = await tailoringService.getTailoringsByResume(
        req.params.resumeId,
        req.user._id
    )

    res.status(200).json({
        count: tailorings.length,
        tailorings
    })
})

/**
 * DELETE /api/tailoring/:id
 * Delete a tailoring record
 */
export const remove = asyncHandler(async (req, res) => {
    await tailoringService.deleteTailoring(
        req.params.id,
        req.user._id
    )

    res.status(200).json({ message: "Tailoring deleted successfully" })
})
