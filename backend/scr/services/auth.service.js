import jwt from "jsonwebtoken"
import env from "../config/env.js"
import User from "../models/User.js"
import ApiError from "../utils/ApiError.js"

/**
 * Generate a signed JWT for the given user ID.
 */
function generateToken(userId) {
    return jwt.sign({ id: userId }, env.jwtSecret, {
        expiresIn: env.jwtExpiresIn
    })
}

/**
 * Returns cookie options for setting/clearing the auth cookie.
 */
function getCookieOptions() {
    return {
        httpOnly: true,
        secure: env.isProd,
        sameSite: env.isProd ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    }
}

/**
 * Register a new user.
 * Throws 409 if email already exists.
 */
async function register({ fullName, email, password }) {
    const exists = await User.findOne({ email })
    if (exists) {
        throw ApiError.conflict("Email already registered")
    }

    const user = await User.create({ fullName, email, password })
    return user
}

/**
 * Authenticate user by email + password.
 * Throws 401 on invalid credentials.
 */
async function login({ email, password }) {
    const user = await User.findOne({ email }).select("+password")
    if (!user) {
        throw ApiError.unauthorized("Invalid email or password")
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
        throw ApiError.unauthorized("Invalid email or password")
    }

    return user
}

/**
 * Update user profile (handles name and fullName).
 */
export async function updateProfile(userId, updateData) {
    const user = await User.findById(userId)
    if (!user) throw ApiError.notFound("User not found")

    // Handle the frontend 'name' vs backend 'fullName' discrepancy
    if (updateData.fullName || updateData.name) {
        user.fullName = updateData.fullName || updateData.name
    }

    await user.save()
    return user
}

/**
 * Change user password.
 */
export async function changePassword(userId, currentPassword, newPassword) {
    // We must explicitly select +password since it is excluded by default
    const user = await User.findById(userId).select("+password")
    if (!user) throw ApiError.notFound("User not found")

    const isMatch = await user.comparePassword(currentPassword)
    if (!isMatch) throw ApiError.badRequest("Incorrect current password")

    user.password = newPassword
    await user.save()
    return { message: "Password updated successfully" }
}

export default { generateToken, getCookieOptions, register, login, updateProfile, changePassword }
