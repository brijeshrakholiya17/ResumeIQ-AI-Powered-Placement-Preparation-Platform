import asyncHandler from "../utils/asyncHandler.js"
import dashboardService from "../services/dashboard.service.js"

/**
 * GET /api/dashboard
 * Get user dashboard stats, trends, recent resumes, and recent analyses
 */
export const getDashboard = asyncHandler(async (req, res) => {
    const data = await dashboardService.getDashboardStats(req.user._id)

    res.status(200).json(data)
})

/**
 * GET /api/insights
 * Get aggregated insights across user's resumes (top issues, strengths, keyword gap, score breakdown)
 */
export const getInsights = asyncHandler(async (req, res) => {
    const insights = await dashboardService.getInsights(req.user._id)

    res.status(200).json(insights)
})

/**
 * GET /api/history
 * Get unified activity timeline (uploads, versions, analyses, rewrites)
 */
export const getHistory = asyncHandler(async (req, res) => {
    const historyData = await dashboardService.getActivityHistory(req.user._id)

    res.status(200).json(historyData)
})

/**
 * GET /api/versions
 * Get all versions across all resumes
 */
export const getVersions = asyncHandler(async (req, res) => {
    const versionsData = await dashboardService.getAllVersions(req.user._id)

    res.status(200).json(versionsData)
})
