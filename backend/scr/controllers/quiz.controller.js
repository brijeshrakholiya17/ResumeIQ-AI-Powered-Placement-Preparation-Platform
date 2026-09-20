import asyncHandler from "../utils/asyncHandler.js"
import quizService from "../services/quiz.service.js"

/**
 * GET /api/quiz/role/:resumeId
 * Resolve or auto-analyze the resume and return its primary role.
 */
export const getResumeRole = asyncHandler(async (req, res) => {
    const roleInfo = await quizService.resolveResumeRole(req.params.resumeId, req.user._id)
    res.status(200).json(roleInfo)
})

/**
 * POST /api/quiz/generate
 * Generate a new quiz from a resume based on its role.
 * Body: { resumeId, difficulty, focusTopic?, role? }
 */
export const generate = asyncHandler(async (req, res) => {
    const { resumeId, difficulty = "normal", focusTopic, role } = req.body

    if (!resumeId) {
        return res.status(400).json({ error: { message: "resumeId is required" } })
    }

    const quiz = await quizService.generateQuiz(resumeId, req.user._id, difficulty, focusTopic || null, role || null)

    res.status(201).json({
        message: "Quiz generated successfully",
        quiz
    })
})

/**
 * POST /api/quiz/:quizId/submit
 * Submit answers for a quiz.
 * Body: { answers: [{ questionIndex, selectedIndex }] }
 */
export const submit = asyncHandler(async (req, res) => {
    const { answers } = req.body

    if (!Array.isArray(answers) || answers.length === 0) {
        return res.status(400).json({ error: { message: "answers array is required" } })
    }

    const quiz = await quizService.submitAnswers(req.params.quizId, req.user._id, answers)

    res.status(200).json({
        message: "Quiz submitted successfully",
        quiz
    })
})

/**
 * GET /api/quiz/history
 * List all completed quizzes for the current user.
 */
export const history = asyncHandler(async (req, res) => {
    const quizzes = await quizService.getQuizHistory(req.user._id)

    res.status(200).json({
        count: quizzes.length,
        quizzes
    })
})

/**
 * GET /api/quiz/:quizId
 * Get a single quiz by ID.
 */
export const getOne = asyncHandler(async (req, res) => {
    const quiz = await quizService.getQuiz(req.params.quizId, req.user._id)

    res.status(200).json({ quiz })
})
