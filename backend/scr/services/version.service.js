import * as Diff from "diff"
import Resume from "../models/Resume.js"
import ResumeVersion from "../models/ResumeVersion.js"
import Analysis from "../models/Analysis.js"
import ApiError from "../utils/ApiError.js"

/**
 * Flatten parsedSections into a single text string for diffing.
 * Produces a readable representation of the resume content.
 */
function flattenParsedSections(sections) {
    const lines = []

    // Basics
    if (sections.basics) {
        const b = sections.basics
        if (b.name) lines.push(b.name)
        if (b.title) lines.push(b.title)
        if (b.location) lines.push(b.location)
        if (b.email) lines.push(b.email)
        if (b.phone) lines.push(b.phone)
        if (b.links?.length) {
            for (const link of b.links) {
                lines.push(`${link.label}: ${link.url}`)
            }
        }
    }

    // Summary / Skills
    if (sections.skills?.length) {
        lines.push("")
        lines.push("SKILLS")
        lines.push(sections.skills.join(", "))
    }

    // Experience
    if (sections.experience?.length) {
        lines.push("")
        lines.push("EXPERIENCE")
        for (const exp of sections.experience) {
            lines.push(`${exp.company} | ${exp.role}`)
            if (exp.location) lines.push(exp.location)
            if (exp.period) lines.push(exp.period)
            if (exp.bullets?.length) {
                for (const bullet of exp.bullets) {
                    lines.push(`• ${bullet}`)
                }
            }
        }
    }

    // Education
    if (sections.education?.length) {
        lines.push("")
        lines.push("EDUCATION")
        for (const edu of sections.education) {
            lines.push(`${edu.school} | ${edu.degree}`)
            if (edu.field) lines.push(edu.field)
            if (edu.location) lines.push(edu.location)
            if (edu.period) lines.push(edu.period)
            if (edu.details) lines.push(edu.details)
        }
    }

    // Projects
    if (sections.projects?.length) {
        lines.push("")
        lines.push("PROJECTS")
        for (const proj of sections.projects) {
            lines.push(proj.name)
            if (proj.description) lines.push(proj.description)
            if (proj.tech?.length) lines.push(`Tech: ${proj.tech.join(", ")}`)
            if (proj.links?.length) {
                for (const link of proj.links) {
                    lines.push(`${link.label}: ${link.url}`)
                }
            }
        }
    }

    // Certifications
    if (sections.certifications?.length) {
        lines.push("")
        lines.push("CERTIFICATIONS")
        for (const cert of sections.certifications) {
            lines.push(`${cert.name}${cert.issuer ? ` – ${cert.issuer}` : ""}${cert.year ? ` (${cert.year})` : ""}`)
        }
    }

    // Languages
    if (sections.languages?.length) {
        lines.push("")
        lines.push("LANGUAGES")
        lines.push(sections.languages.join(", "))
    }

    // Interests
    if (sections.interests?.length) {
        lines.push("")
        lines.push("INTERESTS")
        lines.push(sections.interests.join(", "))
    }

    return lines.join("\n")
}

/**
 * Apply bullet rewrites from an Analysis to create a new ResumeVersion.
 * - resumeId & analysisId are required
 * - versionId is optional (defaults to analysis.versionId or resume.currentVersionId)
 * - rewriteIds is optional (if omitted or empty, applies ALL rewrites in analysis)
 */
async function applyRewrites({ resumeId, versionId, analysisId, rewriteIds, userId }) {
    // Load resume
    const resume = await Resume.findOne({ _id: resumeId, userId })
    if (!resume) {
        throw ApiError.notFound("Resume not found")
    }

    // Load analysis
    const analysis = await Analysis.findOne({ _id: analysisId, userId }).lean()
    if (!analysis) {
        throw ApiError.notFound("Analysis not found")
    }

    // Determine target source version
    const targetVersionId = versionId || analysis.versionId || resume.currentVersionId
    const sourceVersion = await ResumeVersion.findById(targetVersionId).lean()
    if (!sourceVersion) {
        throw ApiError.notFound("Source resume version not found")
    }

    // Filter rewrites: if rewriteIds is provided and non-empty, use matching ones; otherwise apply ALL rewrites
    let rewrites = analysis.bulletRewrites || []
    if (rewriteIds && Array.isArray(rewriteIds) && rewriteIds.length > 0) {
        const idSet = new Set(rewriteIds.map(String))
        rewrites = rewrites.filter(r => idSet.has(String(r._id)))
    }

    if (rewrites.length === 0) {
        throw ApiError.badRequest("No rewrites available in this analysis to apply")
    }

    // Clone parsedSections and apply rewrites
    const newSections = JSON.parse(JSON.stringify(sourceVersion.parsedSections || {}))

    for (const rewrite of rewrites) {
        const section = rewrite.section?.toLowerCase()

        // Search in experience bullets
        if ((!section || section === "experience") && newSections.experience) {
            for (const exp of newSections.experience) {
                if (exp.bullets) {
                    exp.bullets = exp.bullets.map(bullet =>
                        bullet.trim() === rewrite.original.trim() ? rewrite.rewritten : bullet
                    )
                }
            }
        }

        // Search in project bullets/description
        if ((!section || section === "projects") && newSections.projects) {
            for (const proj of newSections.projects) {
                if (proj.description?.trim() === rewrite.original.trim()) {
                    proj.description = rewrite.rewritten
                }
                if (proj.bullets) {
                    proj.bullets = proj.bullets.map(bullet =>
                        bullet.trim() === rewrite.original.trim() ? rewrite.rewritten : bullet
                    )
                }
            }
        }
    }

    const nextVersion = resume.latestVersionNumber + 1

    // Rebuild rawText from new parsedSections
    const newRawText = flattenParsedSections(newSections)

    // Create new version
    const newVersion = await ResumeVersion.create({
        resumeId,
        versionNumber: nextVersion,
        label: `V${nextVersion}`,
        rawText: newRawText,
        parsedSections: newSections,
        sourceType: "rewrite",
        parentVersionId: targetVersionId
    })

    // Update resume
    resume.currentVersionId = newVersion._id
    resume.latestVersionNumber = nextVersion
    await resume.save()

    return newVersion
}

/**
 * Compare two versions using word-level diff.
 * Returns { from, to, parts: [{ value, added, removed }] }
 */
async function diffVersions(resumeId, fromVersionId, toVersionId, userId) {
    // Verify resume ownership
    const resume = await Resume.findOne({ _id: resumeId, userId }).lean()
    if (!resume) {
        throw ApiError.notFound("Resume not found")
    }

    // Load both versions
    const [fromVersion, toVersion] = await Promise.all([
        ResumeVersion.findById(fromVersionId).lean(),
        ResumeVersion.findById(toVersionId).lean()
    ])

    if (!fromVersion || !toVersion) {
        throw ApiError.notFound("One or both versions not found")
    }

    // Flatten to text
    const fromText = flattenParsedSections(fromVersion.parsedSections || {})
    const toText = flattenParsedSections(toVersion.parsedSections || {})

    // Run word diff
    const diffResult = Diff.diffWords(fromText, toText)

    let addedChars = 0
    let removedChars = 0

    // Map to { value, added, removed }
    const parts = diffResult.map(part => {
        if (part.added) addedChars += part.value.length
        if (part.removed) removedChars += part.value.length
        
        return {
            value: part.value,
            added: !!part.added,
            removed: !!part.removed
        }
    })

    return {
        from: {
            id: fromVersion._id,
            label: fromVersion.label,
            versionNumber: fromVersion.versionNumber
        },
        to: {
            id: toVersion._id,
            label: toVersion.label,
            versionNumber: toVersion.versionNumber
        },
        stats: {
            added: addedChars,
            removed: removedChars
        },
        parts
    }
}

/**
 * List all versions for a resume (lightweight).
 */
async function getVersionHistory(resumeId, userId) {
    // Verify ownership
    const resume = await Resume.findOne({ _id: resumeId, userId }).lean()
    if (!resume) {
        throw ApiError.notFound("Resume not found")
    }

    return ResumeVersion.find({ resumeId })
        .select("-rawText -parsedSections")
        .sort({ versionNumber: -1 })
        .lean()
}

/**
 * Get a single version with full detail.
 */
async function getVersion(versionId, userId) {
    const version = await ResumeVersion.findById(versionId)
        .populate("latestAnalysisId")
        .lean()

    if (!version) {
        throw ApiError.notFound("Version not found")
    }

    // Verify ownership through resume
    const resume = await Resume.findOne({ _id: version.resumeId, userId }).lean()
    if (!resume) {
        throw ApiError.notFound("Version not found")
    }

    return version
}

export default {
    applyRewrites,
    diffVersions,
    getVersionHistory,
    getVersion
}
