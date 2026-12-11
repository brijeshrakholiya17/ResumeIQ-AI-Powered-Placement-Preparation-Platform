/**
 * Parse a JSON string returned by an LLM (stripping optional markdown code fences)
 * and validate it against a Zod schema.
 *
 * @template T
 * @param {string} rawContent
 * @param {import("zod").ZodType<T>} schema
 * @returns {T}
 */
export function parseLlmJson(rawContent, schema) {
    if (!rawContent || typeof rawContent !== "string") {
        throw new Error("Empty response from LLM")
    }

    const cleaned = rawContent
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim()

    const parsed = JSON.parse(cleaned)
    return schema.parse(parsed)
}
