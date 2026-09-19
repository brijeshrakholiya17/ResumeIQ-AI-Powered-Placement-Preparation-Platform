/**
 * Retryable LLM call with exponential backoff.
 * Automatically retries on transient errors (503, 429, 500) up to maxRetries times.
 *
 * @param {() => Promise<any>} fn  - Async function wrapping the LLM call
 * @param {number} maxRetries      - Maximum number of retry attempts (default: 3)
 * @param {number} baseDelayMs     - Base delay in ms before first retry (default: 1000)
 * @returns {Promise<any>}
 */
const RETRYABLE_STATUSES = new Set([429, 500, 503, 502, 504])

export async function retryLlm(fn, maxRetries = 3, baseDelayMs = 1000) {
    let lastError

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            return await fn()
        } catch (error) {
            lastError = error

            const status = error?.status ?? error?.code
            const isRetryable = RETRYABLE_STATUSES.has(Number(status))

            if (!isRetryable || attempt === maxRetries) {
                throw error
            }

            // Exponential backoff with ±20% jitter
            const delay = baseDelayMs * 2 ** attempt * (0.8 + Math.random() * 0.4)
            console.warn(
                `LLM call failed with ${status} (attempt ${attempt + 1}/${maxRetries}). ` +
                `Retrying in ${Math.round(delay)}ms...`
            )
            await new Promise((resolve) => setTimeout(resolve, delay))
        }
    }

    throw lastError
}
