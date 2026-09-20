import express from "express"
import { generate, submit, history, getOne } from "../controllers/quiz.controller.js"
import protect from "../middleware/auth.js"

const router = express.Router()

// All quiz routes require authentication
router.use(protect)

// Must be above /:quizId to avoid route conflict
router.get("/history", history)
router.post("/generate", generate)

router.post("/:quizId/submit", submit)
router.get("/:quizId", getOne)

export default router
