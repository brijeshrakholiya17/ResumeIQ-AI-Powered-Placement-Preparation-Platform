import express from "express"
import { register, login, logout, getMe, updateProfileHandler, changePasswordHandler } from "../controllers/auth.controller.js"
import validate from "../middleware/validate.js"
import protect from "../middleware/auth.js"
import { registerSchema, loginSchema, updateProfileSchema, changePasswordSchema } from "../validators/auth.validator.js"
import { authLimiter } from "../middleware/rateLimiter.js"

const router = express.Router()

router.post("/register", authLimiter, validate(registerSchema), register)
router.post("/login", authLimiter, validate(loginSchema), login)
router.post("/logout", protect, logout)
router.get("/me", protect, getMe)
router.put("/profile", protect, validate(updateProfileSchema), updateProfileHandler)
router.put("/password", protect, validate(changePasswordSchema), changePasswordHandler)

export default router
