import mongoose from "mongoose"

const optionSchema = new mongoose.Schema(
    { text: { type: String, required: true } },
    { _id: false }
)

const questionSchema = new mongoose.Schema(
    {
        text: { type: String, required: true },
        options: { type: [optionSchema], required: true },
        correctIndex: { type: Number, required: true },
        topic: { type: String, default: "General" },
        explanation: { type: String, default: "" }
    },
    { _id: false }
)

const answerSchema = new mongoose.Schema(
    {
        questionIndex: { type: Number, required: true },
        selectedIndex: { type: Number, required: true },
        isCorrect: { type: Boolean, required: true }
    },
    { _id: false }
)

const topicBreakdownSchema = new mongoose.Schema(
    {
        topic: { type: String, required: true },
        correct: { type: Number, default: 0 },
        total: { type: Number, default: 0 },
        needsImprovement: { type: Boolean, default: false }
    },
    { _id: false }
)

const aiFeedbackSchema = new mongoose.Schema(
    {
        summary: { type: String, default: "" },
        strengths: { type: [String], default: [] },
        improvements: { type: [String], default: [] },
        topicBreakdown: { type: [topicBreakdownSchema], default: [] }
    },
    { _id: false }
)

const quizSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        resumeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Resume",
            required: true
        },
        versionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ResumeVersion",
            required: true
        },
        resumeTitle: { type: String, default: "Resume" },
        role: { type: String, default: "Software Engineer" },
        difficulty: {
            type: String,
            enum: ["normal", "hard"],
            required: true
        },
        focusTopic: { type: String, default: null },
        questions: { type: [questionSchema], default: [] },
        answers: { type: [answerSchema], default: [] },
        score: { type: Number, default: 0 },
        totalQuestions: { type: Number, default: 0 },
        completedAt: { type: Date, default: null },
        aiFeedback: { type: aiFeedbackSchema, default: null }
    },
    { timestamps: true }
)

const Quiz = mongoose.model("Quiz", quizSchema)
export default Quiz
