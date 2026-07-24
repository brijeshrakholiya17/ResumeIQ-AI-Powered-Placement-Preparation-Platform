import ApiError from "../utils/ApiError.js"

/**
 * Reusable Zod validation middleware.
 * Parses req.body against the provided schema.
 * On failure, throws ApiError.badRequest with Zod issue details.
 */
const validate = (schema) => (req, _res, next) => {
    const result = schema.safeParse(req.body)

    if (!result.success) {
        const details = result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message
        }))
        throw ApiError.badRequest("Validation failed", details)
    }

    req.body = result.data
    next()
}

export default validate
