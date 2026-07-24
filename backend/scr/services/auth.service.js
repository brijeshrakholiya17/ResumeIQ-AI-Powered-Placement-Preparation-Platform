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

export default { generateToken, getCookieOptions, register, login }
