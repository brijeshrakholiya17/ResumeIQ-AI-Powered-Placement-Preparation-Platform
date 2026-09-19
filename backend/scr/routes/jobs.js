import express from "express"
import { getJobs } from "../controllers/jobs.controller.js"
import protect from "../middleware/auth.js"

const router = express.Router()

router.use(protect)

// GET /api/jobs/:resumeId?page=1
router.get("/:resumeId", getJobs)

export default router
