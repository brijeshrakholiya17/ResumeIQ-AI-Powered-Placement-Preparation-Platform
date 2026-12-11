import asyncHandler from "../utils/asyncHandler.js"
import authService from "../services/auth.service.js"
import env from "../config/env.js"

/**
 * POST /api/auth/register
 */
export const register = asyncHandler(async (req, res) => {
    const user = await authService.register(req.body)
    const token = authService.generateToken(user._id)

    res.cookie(env.cookieName, token, authService.getCookieOptions())
    res.status(201).json({
        message: "Registration successful",
        user
    })
})

/**
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
    const user = await authService.login(req.body)
    const token = authService.generateToken(user._id)

    res.cookie(env.cookieName, token, authService.getCookieOptions())
    res.status(200).json({
        message: "Login successful",
        user
    })
})

/**
 * POST /api/auth/logout
 */
export const logout = asyncHandler(async (_req, res) => {
    res.clearCookie(env.cookieName, authService.getCookieOptions())
    res.status(200).json({ message: "Logged out successfully" })
})

/**
 * GET /api/auth/me
 */
export const getMe = asyncHandler(async (req, res) => {
    res.status(200).json({ user: req.user })
})

/**
 * PUT /api/auth/profile
 */
export const updateProfileHandler = asyncHandler(async (req, res) => {
    const user = await authService.updateProfile(req.user._id, req.body)
    res.status(200).json({ status: "success", message: "Profile updated successfully", user, data: { user } })
})

/**
 * PUT /api/auth/password
 */
export const changePasswordHandler = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body
    const result = await authService.changePassword(req.user._id, currentPassword, newPassword)
    res.status(200).json({ status: "success", ...result, data: result })
})

