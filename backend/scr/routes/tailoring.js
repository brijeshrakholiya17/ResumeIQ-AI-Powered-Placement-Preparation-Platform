import express from "express"
import { tailor, getOne, history, remove } from "../controllers/tailoring.controller.js"
import protect from "../middleware/auth.js"
import validate from "../middleware/validate.js"
import { tailorBodySchema } from "../validators/tailoring.validator.js"
import { aiLimiter } from "../middleware/rateLimiter.js"

const router = express.Router()

// All tailoring routes require authentication
router.use(protect)

// Must be above /:id to avoid route conflict
router.get("/resume/:resumeId", history)

router.post("/:versionId", aiLimiter, validate(tailorBodySchema), tailor)
router.get("/:id", getOne)
router.delete("/:id", remove)

export default router
