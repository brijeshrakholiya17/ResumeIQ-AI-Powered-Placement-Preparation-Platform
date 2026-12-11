import express from "express"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import cors from "cors"
import cookieParser from "cookie-parser"
import morgan from "morgan"

import env from "./config/env.js"
import connectDB from "./config/db.js"
import { notFound, errorHandler } from "./middleware/errorHandler.js"

import healthRouter from "./routes/health.js"
import authRouter from "./routes/auth.js"
import resumeRouter from "./routes/resume.js"
import analysisRouter from "./routes/analysis.js"
import dashboardRouter from "./routes/dashboard.js"
import tailoringRouter from "./routes/tailoring.js"
import jobsRouter from "./routes/jobs.js"
import quizRouter from "./routes/quiz.js"

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.set("trust proxy", 1);

app.use(cors({
    origin: true,
    credentials: true
}))
app.use(cookieParser())
app.use(express.json({ limit: "1mb" }))
app.use(express.urlencoded({ extended: true, limit: "1mb" }))
if (!env.isProd) app.use(morgan("dev"))

//All Routes 
app.use("/api/health", healthRouter)
app.use("/api/auth", authRouter)
app.use("/api/resumes", resumeRouter)
app.use("/api/analysis", analysisRouter)
app.use("/api", dashboardRouter)
app.use("/api/tailoring", tailoringRouter)
app.use("/api/jobs", jobsRouter)
app.use("/api/quiz", quizRouter)

const frontendDist = path.resolve(__dirname, "../../frontend/dist");
if (env.isProd || fs.existsSync(path.join(frontendDist, "index.html"))) {
    app.use(express.static(frontendDist));
    app.use((req, res, next) => {
        if (req.path.startsWith("/api")) return next();
        res.sendFile(path.join(frontendDist, "index.html"));
    });
}

app.use(notFound);
app.use(errorHandler)

async function start() {
    try {
        await connectDB()
        app.listen(env.port, () => {
            console.log(`Server running on http://localhost:${env.port}`)
        })
    } catch (error) {
        console.error("Server failed to start:", error)
        process.exit(1)
    }
}

start()

export default app
