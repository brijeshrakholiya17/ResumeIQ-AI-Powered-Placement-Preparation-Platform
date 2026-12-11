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
    const search = req.query.search ? String(req.query.search).trim() : ""
    const workMode = req.query.workMode ? String(req.query.workMode).trim() : "all"
    const employmentType = req.query.employmentType ? String(req.query.employmentType).split(",").map((s) => s.trim()).filter(Boolean) : []
    const experienceLevel = req.query.experienceLevel ? String(req.query.experienceLevel).split(",").map((s) => s.trim()).filter(Boolean) : []
    const minScore = req.query.minScore ? parseInt(req.query.minScore) || 0 : 0
    const source = req.query.source ? String(req.query.source).split(",").map((s) => s.trim()).filter(Boolean) : []

    const result = await jobsService.getJobsForResume(
        req.params.resumeId,
        req.user._id,
        page,
        role,
        country,
        refresh,
        {
            search,
            workMode,
            employmentType,
            experienceLevel,
            minScore,
            source,
        }
    )

    res.status(200).json(result)
})
