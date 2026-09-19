import dotenv from "dotenv"

dotenv.config();

const required = ["MONGO_URL", "JWT_SECRET"]

const missing = required.filter((key) => !process.env[key])

if (missing.length) {
    console.error("Missing required environment variables:", missing)
    process.exit(1)
}

const env = {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT) || 5000,
    mongoUrl: process.env.MONGO_URL,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
    cookieName: process.env.COOKIE_NAME || "arr_token",
    clientOrigin: (process.env.CLIENT_ORIGIN || "http://localhost:5173,http://localhost:5174").split(",").map((origin) => origin.trim()),
    llmApiKey: process.env.LLM_API_KEY || "",
    llmBaseUrl: process.env.LLM_BASE_URL || "https://integrate.api.nvidia.com/v1",
    llmModel: process.env.LLM_MODEL || "nvidia/nemotron-3-super-120b-a12b",
    jSearchApiKey: process.env.JSEARCH_API_KEY || "",
    isProd: process.env.NODE_ENV === "production"
}

export default env