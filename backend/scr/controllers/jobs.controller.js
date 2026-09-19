import asyncHandler from "../utils/asyncHandler.js"
import jobsService from "../services/jobs.service.js"

/**
 * GET /api/jobs/:resumeId?page=1
 * Fetch job recommendations for a resume based on its parsed sections.
 */
export const getJobs = asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1)
    const role = req.query.role ? String(req.query.role).trim() : null
    const country = req.query.country ? String(req.query.country).trim() : "india"
    const refresh = req.query.refresh === "true" || req.query.refresh === "1"

    const result = await jobsService.getJobsForResume(
        req.params.resumeId,
        req.user._id,
        page,
        role,
        country,
        refresh
    )

    res.status(200).json(result)
})
