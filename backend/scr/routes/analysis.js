import express from "express"
import { analyze, getOne, getByVersion, history } from "../controllers/analysis.controller.js"
import protect from "../middleware/auth.js"
import { aiLimiter } from "../middleware/rateLimiter.js"

const router = express.Router()

// All analysis routes require authentication
router.use(protect)

// Must be above /:id to avoid route conflict
router.get("/version/:versionId", getByVersion)
router.get("/resume/:resumeId", history)

router.post("/:versionId", aiLimiter, analyze)
router.get("/:id", getOne)

export default router
