import express from "express"
import { getDashboard, getInsights, getHistory, getVersions } from "../controllers/dashboard.controller.js"
import protect from "../middleware/auth.js"

const router = express.Router()

router.use(protect)

router.get("/dashboard", getDashboard)
router.get("/insights", getInsights)
router.get("/history", getHistory)
router.get("/versions", getVersions)

export default router
