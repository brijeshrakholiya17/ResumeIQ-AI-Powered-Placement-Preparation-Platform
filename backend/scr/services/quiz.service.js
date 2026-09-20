import { z } from "zod"
import llm from "../lib/llm.js"
import { zodToJsonSchema } from "zod-to-json-schema"
import env from "../config/env.js"
import Quiz from "../models/Quiz.js"
import Resume from "../models/Resume.js"
import ResumeVersion from "../models/ResumeVersion.js"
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
 * Generate a quiz from a resume's latest version.
 */
async function generateQuiz(resumeId, userId, difficulty = "normal", focusTopic = null) {
    // Validate resume belongs to user
    const resume = await Resume.findOne({ _id: resumeId, userId }).lean()
    if (!resume) throw ApiError.notFound("Resume not found")

    // Get the latest version
    const version = await ResumeVersion.findOne({ resumeId })
        .sort({ versionNumber: -1 })
        .lean()

    if (!version) throw ApiError.notFound("No resume version found")
    if (!version.rawText) throw ApiError.badRequest("Resume has no text to generate quiz from")

    // Call LLM to generate quiz questions
    let questions
    try {
        const schema = zodToJsonSchema(quizGenerationSchema, { name: "QuizGeneration" })
        const prompt = getQuizGenerationPrompt(version.rawText, difficulty, QUESTION_COUNT, focusTopic)

        const response = await retryLlm(() => llm.chat.completions.create({
            model: env.llmModel,
            messages: [
                {
                    role: "system",
                    content: `You are a quiz generator. Return ONLY valid JSON matching this schema:\n${JSON.stringify(schema, null, 2)}`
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

    // Save quiz to DB
    const quiz = await Quiz.create({
        userId,
        resumeId,
        versionId: version._id,
        resumeTitle: resume.title || "Resume",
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
                    content: `You are a career coach. Return ONLY valid JSON matching this schema:\n${JSON.stringify(schema, null, 2)}`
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
            summary: `You scored ${score} out of ${quiz.totalQuestions} (${Math.round((score / quiz.totalQuestions) * 100)}%).`,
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
        .select("resumeTitle difficulty score totalQuestions completedAt createdAt focusTopic")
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
    generateQuiz,
    submitAnswers,
    getQuizHistory,
    getQuiz
}
