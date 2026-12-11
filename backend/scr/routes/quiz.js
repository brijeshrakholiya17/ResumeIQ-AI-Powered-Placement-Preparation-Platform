import express from "express"
import { generate, submit, history, getOne, getResumeRole } from "../controllers/quiz.controller.js"
import protect from "../middleware/auth.js"
import { aiLimiter } from "../middleware/rateLimiter.js"

const router = express.Router()

// All quiz routes require authentication
router.use(protect)

// Must be above /:quizId to avoid route conflict
router.get("/history", history)
router.get("/role/:resumeId", getResumeRole)
router.post("/generate", aiLimiter, generate)

router.post("/:quizId/submit", submit)
router.get("/:quizId", getOne)

export default router
