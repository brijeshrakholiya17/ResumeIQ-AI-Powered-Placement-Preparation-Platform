import asyncHandler from "../utils/asyncHandler.js"
import resumeService from "../services/resume.service.js"
import ApiError from "../utils/ApiError.js"

/**
 * POST /api/resumes/upload
 * Upload PDF → extract text → parse with Gemini → save resume + V1
 */
export const upload = asyncHandler(async (req, res) => {
    if (!req.file) {
        throw ApiError.badRequest("Please upload a PDF file")
    }

    // 1. Extract text from PDF buffer
    const rawText = await resumeService.extractText(req.file.buffer)

    // 2. Parse with Gemini structured output
    const parsedSections = await resumeService.parseWithGemini(rawText)

    // 3. Save resume + V1
    const { resume, version } = await resumeService.createResume({
        userId: req.user._id,
        fileName: req.file.originalname,
        rawText,
        parsedSections
    })

    res.status(201).json({
        message: "Resume uploaded and parsed successfully",
        resume,
        version
    })
})

/**
 * GET /api/resumes
 * List all resumes for the authenticated user
 */
export const list = asyncHandler(async (req, res) => {
    const resumes = await resumeService.getUserResumes(req.user._id)

    res.status(200).json({
        count: resumes.length,
        resumes
    })
})

/**
 * GET /api/resumes/:id
 * Get a single resume with full parsed data
 */
export const getOne = asyncHandler(async (req, res) => {
    const resume = await resumeService.getResumeById(req.params.id, req.user._id)

    res.status(200).json({ resume })
})

/**
 * DELETE /api/resumes/:id
 * Delete a resume and all its versions
 */
export const remove = asyncHandler(async (req, res) => {
    await resumeService.deleteResume(req.params.id, req.user._id)

    res.status(200).json({ message: "Resume deleted successfully" })
})
