import express from "express"
import { upload as uploadResume, list, getOne, remove } from "../controllers/resume.controller.js"
import protect from "../middleware/auth.js"
import upload from "../config/multer.js"

const router = express.Router()

// All resume routes require authentication
router.use(protect)

router.post("/upload", upload.single("resume"), uploadResume)
router.get("/", list)
router.get("/:id", getOne)
router.delete("/:id", remove)

export default router
