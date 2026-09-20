import { z } from "zod"
import llm from "../lib/llm.js"
import { zodToJsonSchema } from "zod-to-json-schema"
import env from "../config/env.js"
import Quiz from "../models/Quiz.js"
import Resume from "../models/Resume.js"
import ResumeVersion from "../models/ResumeVersion.js"
import Analysis from "../models/Analysis.js"
import analysisService from "./analysis.service.js"
import ApiError from "../utils/ApiError.js"
import { retryLlm } from "../utils/retryLlm.js"
import {
    quizGenerationSchema,
    quizFeedbackSchema,
    getQuizGenerationPrompt,
    getQuizFeedbackPrompt
} from "../prompts/quiz.prompt.js"

const QUESTION_COUNT = 10

/**
 * Fast LLM fallback to detect the professional role from resume text.
 */
async function detectRoleFromText(rawText) {
    try {
        const response = await retryLlm(() => llm.chat.completions.create({
            model: env.llmModel,
            messages: [
                {
                    role: "system",
                    content: "You are an expert technical recruiter. Based on the resume text, determine the single most accurate primary professional job title/role (e.g. 'Full Stack Developer', 'Frontend Engineer', 'Backend Engineer', 'DevOps Engineer', 'Data Scientist', 'iOS Developer', 'Product Manager'). Return ONLY the 2-4 word job title without quotes or punctuation."
                },
                {
                    role: "user",
                    content: rawText.slice(0, 3500)
                }
            ]
        }))
        const role = response.choices[0]?.message?.content?.trim().replace(/^["']|["']$/g, "")
        return role || "Software Engineer"
    } catch (err) {
        console.error("Failed to detect role from text:", err)
        return "Software Engineer"
    }
}

/**
 * Check if the resume has been analyzed before.
 * If analyzed: retrieve the role it is based on.
 * If NOT analyzed: analyze the resume first, find the role, and save the analysis.
 */
async function getOrDetectResumeRole(resume, version, userId, requestedRole = null) {
    if (requestedRole && requestedRole.trim()) {
        return { role: requestedRole.trim(), isAnalyzed: true, wasJustAnalyzed: false }
    }

    // 1. Check if an Analysis already exists
    let analysis = await Analysis.findOne({ versionId: version._id, userId }).sort({ createdAt: -1 })
    if (!analysis) {
        analysis = await Analysis.findOne({ resumeId: resume._id, userId }).sort({ createdAt: -1 })
    }

    let wasJustAnalyzed = false

    if (!analysis) {
        // Resume has not been analyzed before! Run analysis now to find role & score
        try {
            console.log(`[Quiz] Resume ${resume._id} not analyzed before. Running analysis...`)
            analysis = await analysisService.analyzeResume(version._id, userId)
            wasJustAnalyzed = true
        } catch (err) {
            console.error("[Quiz] Auto-analysis of resume failed:", err)
        }
    }

    // Extract role from analysis
    let role = analysis?.targetRole?.trim() || analysis?.detectedRole?.trim()

    // Fallback: check parsed sections basics or experience
    if (!role) {
        role = version.parsedSections?.basics?.title?.trim() ||
               version.parsedSections?.experience?.[0]?.role?.trim()
    }

    // Fallback: fast LLM extraction
    if (!role) {
        role = await detectRoleFromText(version.rawText)
    }

    // Cache detected role back onto the analysis if missing
    if (analysis && !analysis.targetRole) {
        await Analysis.findByIdAndUpdate(analysis._id, {
            targetRole: role,
            detectedRole: role
        })
    }

    return {
        role: role || "Software Engineer",
        isAnalyzed: true,
        wasJustAnalyzed,
        analysisId: analysis?._id || null
    }
}

/**
 * Public resolver to check/analyze a resume and return its role.
 */
async function resolveResumeRole(resumeId, userId) {
    const resume = await Resume.findOne({ _id: resumeId, userId }).lean()
    if (!resume) throw ApiError.notFound("Resume not found")

    const version = await ResumeVersion.findOne({ resumeId })
        .sort({ versionNumber: -1 })
        .lean()

    if (!version) throw ApiError.notFound("No resume version found")
    if (!version.rawText) throw ApiError.badRequest("Resume has no text to analyze")

    return getOrDetectResumeRole(resume, version, userId)
}

/**
 * Generate a quiz from a resume's latest version.
 * Ensures the resume is analyzed, role is detected, and questions are generated based on the role only.
 */
async function generateQuiz(resumeId, userId, difficulty = "normal", focusTopic = null, requestedRole = null) {
    // Validate resume belongs to user
    const resume = await Resume.findOne({ _id: resumeId, userId }).lean()
    if (!resume) throw ApiError.notFound("Resume not found")

    // Get the latest version
    const version = await ResumeVersion.findOne({ resumeId })
        .sort({ versionNumber: -1 })
        .lean()

    if (!version) throw ApiError.notFound("No resume version found")
    if (!version.rawText) throw ApiError.badRequest("Resume has no text to generate quiz from")

    // Resolve or detect role (triggers analysis if not analyzed before)
    const roleInfo = await getOrDetectResumeRole(resume, version, userId, requestedRole)
    const targetRole = roleInfo.role || "Software Engineer"

    // Call LLM to generate role-based quiz questions
    let questions
    try {
        const schema = zodToJsonSchema(quizGenerationSchema, { name: "QuizGeneration" })
        const prompt = getQuizGenerationPrompt(version.rawText, targetRole, difficulty, QUESTION_COUNT, focusTopic)

        const response = await retryLlm(() => llm.chat.completions.create({
            model: env.llmModel,
            messages: [
                {
                    role: "system",
                    content: `You are a technical interviewer generating role-based interview questions. Return ONLY valid JSON matching this schema:\n${JSON.stringify(schema, null, 2)}`
                },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        }))

        const parsed = JSON.parse(response.choices[0].message.content)
        const validated = quizGenerationSchema.parse(parsed)
        questions = validated.questions
    } catch (error) {
        console.error("LLM quiz generation error:", error)
        throw ApiError.internal("AI failed to generate quiz questions. Please try again.")
    }

    // Save quiz to DB with role
    const quiz = await Quiz.create({
        userId,
        resumeId,
        versionId: version._id,
        resumeTitle: resume.title || "Resume",
        role: targetRole,
        difficulty,
        focusTopic,
        questions,
        totalQuestions: questions.length
    })

    return quiz
}

/**
 * Submit answers, score the quiz, generate AI feedback.
 */
async function submitAnswers(quizId, userId, userAnswers) {
    const quiz = await Quiz.findOne({ _id: quizId, userId })
    if (!quiz) throw ApiError.notFound("Quiz not found")
    if (quiz.completedAt) throw ApiError.badRequest("This quiz has already been submitted")

    // Score the answers
    const scoredAnswers = userAnswers.map((a) => {
        const question = quiz.questions[a.questionIndex]
        if (!question) return null
        return {
            questionIndex: a.questionIndex,
            selectedIndex: a.selectedIndex,
            isCorrect: a.selectedIndex === question.correctIndex
        }
    }).filter(Boolean)

    const score = scoredAnswers.filter(a => a.isCorrect).length

    // Load resume version for feedback prompt
    const version = await ResumeVersion.findById(quiz.versionId).lean()

    // Generate AI feedback
    let aiFeedback = null
    try {
        const schema = zodToJsonSchema(quizFeedbackSchema, { name: "QuizFeedback" })
        const prompt = getQuizFeedbackPrompt(
            version?.rawText || "",
            quiz.role || "Software Engineer",
            quiz.questions,
            scoredAnswers,
            score,
            quiz.totalQuestions,
            quiz.difficulty
        )

        const response = await retryLlm(() => llm.chat.completions.create({
            model: env.llmModel,
            messages: [
                {
                    role: "system",
                    content: `You are a technical hiring manager evaluating role performance. Return ONLY valid JSON matching this schema:\n${JSON.stringify(schema, null, 2)}`
                },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        }))

        const parsed = JSON.parse(response.choices[0].message.content)
        aiFeedback = quizFeedbackSchema.parse(parsed)
    } catch (error) {
        console.error("LLM feedback generation error:", error)
        // Fallback: generate basic feedback without AI
        aiFeedback = {
            summary: `You scored ${score} out of ${quiz.totalQuestions} (${Math.round((score / quiz.totalQuestions) * 100)}%) for the ${quiz.role || "technical"} role.`,
            strengths: [],
            improvements: [],
            topicBreakdown: []
        }
    }

    // Update quiz
    quiz.answers = scoredAnswers
    quiz.score = score
    quiz.completedAt = new Date()
    quiz.aiFeedback = aiFeedback
    await quiz.save()

    return quiz
}

/**
 * List quiz history for a user (lightweight).
 */
async function getQuizHistory(userId) {
    return Quiz.find({ userId, completedAt: { $ne: null } })
        .select("resumeTitle resumeId role difficulty score totalQuestions completedAt createdAt focusTopic")
        .sort({ completedAt: -1 })
        .lean()
}

/**
 * Get a full quiz by ID.
 */
async function getQuiz(quizId, userId) {
    const quiz = await Quiz.findOne({ _id: quizId, userId }).lean()
    if (!quiz) throw ApiError.notFound("Quiz not found")
    return quiz
}

export default {
    resolveResumeRole,
    generateQuiz,
    submitAnswers,
    getQuizHistory,
    getQuiz
}
