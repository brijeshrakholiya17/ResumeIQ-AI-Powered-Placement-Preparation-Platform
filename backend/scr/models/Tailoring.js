import mongoose from "mongoose"

// --- Sub-schemas ---

const tailoredItemSchema = new mongoose.Schema(
    {
        original: { type: String, required: true },
        tailored: { type: String, required: true },
        rationale: { type: String, required: true }
    },
    { _id: false }
)

// --- Main schema ---

const tailoringSchema = new mongoose.Schema(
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
            required: true,
            index: true
        },
        versionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ResumeVersion",
            required: true,
            index: true
        },
        jobTitle: { type: String, default: "" },
        companyName: { type: String, default: "" },
        jobDescription: { type: String, required: true },
        matchScore: { type: Number, min: 0, max: 100, required: true },
        keywordsMatched: { type: [String], default: [] },
        keywordsMissing: { type: [String], default: [] },
        tailoredSummary: { type: String, default: "" },
        tailoredSkills: { type: [String], default: [] },
        tailoredExperience: { type: [tailoredItemSchema], default: [] },
        tailoredProjects: { type: [tailoredItemSchema], default: [] },
        recommendation: { type: String, default: "" },
        model: { type: String, required: true },
        promptTokens: Number,
        responseTokens: Number
    },
    { timestamps: true }
)

tailoringSchema.index({ userId: 1, createdAt: -1 })

const Tailoring = mongoose.model("Tailoring", tailoringSchema)

export default Tailoring
