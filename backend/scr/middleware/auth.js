import jwt from "jsonwebtoken"
import env from "../config/env.js"
import User from "../models/User.js"
import ApiError from "../utils/ApiError.js"
import asyncHandler from "../utils/asyncHandler.js"

/**
 * Protect middleware — verifies JWT from HTTP-only cookie,
 * attaches user to req.user, or throws 401.
 */
const protect = asyncHandler(async (req, _res, next) => {
    const token = req.cookies[env.cookieName]

    if (!token) {
        throw ApiError.unauthorized("Not authenticated — please log in")
    }

    let decoded
    try {
        decoded = jwt.verify(token, env.jwtSecret)
    } catch {
        throw ApiError.unauthorized("Invalid or expired token")
    }

    const user = await User.findById(decoded.id)
    if (!user) {
        throw ApiError.unauthorized("User no longer exists")
    }

    req.user = user
    next()
})

export default protect
