import express from "express"
import { upload as uploadResume, list, getOne, remove } from "../controllers/resume.controller.js"
import { applyRewrites, diff, history, getOne as getVersion } from "../controllers/version.controller.js"
import protect from "../middleware/auth.js"
import upload from "../config/multer.js"

const router = express.Router()

// All resume routes require authentication
router.use(protect)

// Resume CRUD
router.post("/upload", upload.single("resume"), uploadResume)
router.get("/", list)

// Version routes (must be above /:id to avoid conflict)
router.post("/:resumeId/apply-rewrites", applyRewrites)
router.post("/apply-rewrites", applyRewrites)
router.get("/versions/:id", getVersion)
router.get("/:resumeId/diff", diff)
router.get("/:resumeId/versions", history)

// Resume by ID (keep last — catches all /:id patterns)
router.get("/:id", getOne)
router.delete("/:id", remove)

export default router
