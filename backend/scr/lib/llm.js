import OpenAI from "openai"
import env from "../config/env.js"

const llm = new OpenAI({
    apiKey: env.llmApiKey,
    baseURL: env.llmBaseUrl
})

export default llm
