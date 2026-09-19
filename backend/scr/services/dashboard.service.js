import Resume from "../models/Resume.js"
import ResumeVersion from "../models/ResumeVersion.js"
import Analysis from "../models/Analysis.js"
import Tailoring from "../models/Tailoring.js"

/**
 * Get aggregated dashboard statistics, trends, and recent items for a user.
 */
async function getDashboardStats(userId) {
    const resumes = await Resume.find({ userId }).sort({ updatedAt: -1 }).lean()
    
    // Totals
    const resumeCount = resumes.length
    if (resumeCount === 0) {
        return { totals: { resumes: 0 } }
    }
    
    const latestResume = resumes[0]
    
    const versions = await ResumeVersion.find({ 
        resumeId: { $in: resumes.map(r => r._id) } 
    }).sort({ createdAt: 1 }).lean()
    
    const analyses = await Analysis.find({ userId }).sort({ createdAt: 1 }).lean()
    
    const rewritesCount = versions.filter(v => v.sourceType === "rewrite").length
    const analysesCount = analyses.length
    
    const totals = { resumes: resumeCount, rewrites: rewritesCount, analyses: analysesCount }
    
    // scoreSeries
    const scoreSeries = analyses.map((a, i) => ({
        score: a.atsScore || 0,
        label: `V${i + 1}`,
        at: a.createdAt,
        resumeTitle: resumes.find(r => r._id.toString() === a.resumeId.toString())?.title
    }))

    // versionStack
    const versionStack = versions.map((v, i) => {
        const analysis = analyses.slice().reverse().find(a => a.versionId.toString() === v._id.toString())
        return {
            id: v._id,
            label: v.label || `V${v.versionNumber}`,
            score: analysis?.atsScore || null,
            title: resumes.find(r => r._id.toString() === v.resumeId.toString())?.title,
            source: v.sourceType || "upload"
        }
    })

    // KPI
    const atsScores = analyses.map(a => a.atsScore || 0)
    const latestScore = atsScores.length > 0 ? atsScores[atsScores.length - 1] : null
    const previousScore = atsScores.length > 1 ? atsScores[atsScores.length - 2] : latestScore
    const scoreDelta = latestScore !== null && previousScore !== null ? latestScore - previousScore : 0
    
    const issueCounts = analyses.map(a => a.issues?.length || 0)
    const latestIssues = issueCounts.length > 0 ? issueCounts[issueCounts.length - 1] : null
    const prevIssues = issueCounts.length > 1 ? issueCounts[issueCounts.length - 2] : latestIssues
    const issuesDelta = latestIssues !== null && prevIssues !== null ? latestIssues - prevIssues : 0

    const latestAnalysis = analyses[analyses.length - 1]
    const kwPresent = latestAnalysis?.keywordsPresent?.length || 0
    const kwMissing = latestAnalysis?.keywordsMissing?.length || 0
    const kwTotal = kwPresent + kwMissing

    const kpi = {
        atsScore: { value: latestScore, delta: scoreDelta, spark: atsScores.slice(-5) },
        versions: { value: versions.length, spark: [1, Math.ceil(versions.length/2), versions.length] },
        issuesIdentified: { value: latestIssues, delta: issuesDelta, spark: issueCounts.slice(-5) },
        keywordsMatched: { value: kwPresent || null, total: kwTotal || null, delta: 0, spark: [Math.floor(kwPresent/2), kwPresent] }
    }

    // Activity
    const activity = []
    
    for (const r of resumes) {
        activity.push({
            id: `res_${r._id}`,
            type: "upload",
            title: `Uploaded ${r.title}`,
            subtitle: "Original PDF",
            label: "Upload",
            at: r.createdAt
        })
    }
    for (const a of analyses) {
        activity.push({
            id: `ana_${a._id}`,
            type: "analyze",
            title: `Analyzed Resume`,
            subtitle: `ATS Score: ${a.atsScore}`,
            label: "Analysis",
            at: a.createdAt
        })
    }
    for (const v of versions) {
        if (v.sourceType === "rewrite") {
            activity.push({
                id: `ver_${v._id}`,
                type: "rewrite",
                title: `Applied Rewrites`,
                subtitle: `New version created`,
                label: v.label || `V${v.versionNumber}`,
                at: v.createdAt
            })
        }
    }
    
    activity.sort((a, b) => new Date(b.at) - new Date(a.at))

    return {
        totals,
        latestResume: { _id: latestResume._id, title: latestResume.title },
        scoreSeries,
        versionStack,
        kpi,
        activity: activity.slice(0, 10)
    }
}

/**
 * Get aggregated insights across all candidate's resume versions & analyses.
 */
async function getInsights(userId) {
    const analyses = await Analysis.find({ userId }).populate("resumeId", "title").sort({ createdAt: 1 }).lean()

    if (analyses.length === 0) {
        return { empty: true }
    }

    const totalAnalyses = analyses.length
    let totalScore = 0
    let bestScoreValue = 0
    let bestScoreTitle = ""
    
    const scoreTrend = []
    
    const issueMap = new Map()
    const missingKwMap = new Map()
    const presentKwMap = new Map()
    
    const resumeStats = new Map()

    for (const a of analyses) {
        const score = a.atsScore || 0
        totalScore += score
        
        const resumeTitle = a.resumeId?.title || "Unknown Resume"
        const rId = a.resumeId?._id?.toString() || a.resumeId

        if (score >= bestScoreValue) {
            bestScoreValue = score
            bestScoreTitle = resumeTitle
        }

        scoreTrend.push({
            score,
            at: a.createdAt,
            resumeTitle
        })

        if (a.issues) {
            for (const issue of a.issues) {
                const key = issue.title
                if (!issueMap.has(key)) {
                    issueMap.set(key, { title: key, severity: issue.severity, count: 0 })
                }
                issueMap.get(key).count += 1
            }
        }

        if (a.keywordsMissing) {
            for (const kw of a.keywordsMissing) {
                const k = kw.trim().toLowerCase()
                missingKwMap.set(k, (missingKwMap.get(k) || 0) + 1)
            }
        }

        if (a.keywordsPresent) {
            for (const kw of a.keywordsPresent) {
                const k = kw.trim().toLowerCase()
                presentKwMap.set(k, (presentKwMap.get(k) || 0) + 1)
            }
        }

        if (rId) {
            if (!resumeStats.has(rId)) {
                resumeStats.set(rId, { resumeId: rId, title: resumeTitle, scores: [], count: 0 })
            }
            resumeStats.get(rId).scores.push(score)
            resumeStats.get(rId).count += 1
        }
    }

    const averageScore = Math.round(totalScore / totalAnalyses)

    const topIssues = Array.from(issueMap.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 10)
        
    const topMissingKeywords = Array.from(missingKwMap.entries())
        .map(([k, c]) => ({ keyword: k, count: c }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 15)
        
    const topPresentKeywords = Array.from(presentKwMap.entries())
        .map(([k, c]) => ({ keyword: k, count: c }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 15)

    const resumePerformance = Array.from(resumeStats.values()).map(r => {
        const first = r.scores[0]
        const latest = r.scores[r.scores.length - 1]
        const best = Math.max(...r.scores)
        return {
            resumeId: r.resumeId,
            title: r.title,
            latestScore: latest,
            bestScore: best,
            improvement: latest - first,
            analysesCount: r.count
        }
    }).sort((a, b) => b.latestScore - a.latestScore)

    return {
        empty: false,
        averageScore,
        bestScore: {
            value: bestScoreValue,
            resumeTitle: bestScoreTitle
        },
        totalAnalyses,
        scoreTrend,
        topIssues,
        topMissingKeywords,
        topPresentKeywords,
        resumePerformance
    }
}

/**
 * Get unified activity history across candidate's resumes, versions, and analyses.
 */
async function getActivityHistory(userId) {
    const resumes = await Resume.find({ userId }).sort({ createdAt: -1 }).lean()
    const resumeIds = resumes.map(r => r._id)

    const versions = await ResumeVersion.find({ resumeId: { $in: resumeIds } }).lean()
    const analyses = await Analysis.find({ userId }).lean()
    const tailorings = await Tailoring.find({ resumeId: { $in: resumeIds } }).lean()

    const events = []

    for (const r of resumes) {
        events.push({
            id: `upload_${r._id}`,
            resumeId: r._id,
            type: "upload",
            title: `Uploaded ${r.title}`,
            subtitle: "Original PDF parsed",
            label: "Upload",
            at: r.createdAt
        })
    }

    for (const a of analyses) {
        events.push({
            id: `analyze_${a._id}`,
            resumeId: a.resumeId,
            type: "analyze",
            title: `Analyzed Resume`,
            subtitle: `ATS Score: ${a.atsScore}`,
            label: "Analysis",
            at: a.createdAt
        })
    }

    for (const v of versions) {
        if (v.sourceType === "rewrite") {
            events.push({
                id: `rewrite_${v._id}`,
                resumeId: v.resumeId,
                type: "rewrite",
                title: `Applied Rewrites`,
                subtitle: `New version created`,
                label: v.label || `V${v.versionNumber}`,
                at: v.createdAt
            })
        }
    }

    for (const t of tailorings) {
        events.push({
            id: `tailor_${t._id}`,
            resumeId: t.resumeId,
            type: "tailor",
            title: `Tailored Resume`,
            subtitle: `For: ${t.jobTitle || "Job"}${t.companyName ? ` at ${t.companyName}` : ""}`,
            label: "Tailor",
            at: t.createdAt
        })
    }

    events.sort((a, b) => new Date(b.at) - new Date(a.at))

    const totals = {
        all: events.length,
        upload: events.filter(e => e.type === "upload").length,
        analyze: events.filter(e => e.type === "analyze").length,
        rewrite: events.filter(e => e.type === "rewrite").length,
        tailor: events.filter(e => e.type === "tailor").length
    }

    return { events, totals }
}

async function getAllVersions(userId) {
    const resumes = await Resume.find({ userId }).lean()
    const resumeIds = resumes.map(r => r._id)

    const versions = await ResumeVersion.find({ resumeId: { $in: resumeIds } })
        .sort({ createdAt: -1 })
        .lean()
        
    const analyses = await Analysis.find({ userId }).lean()

    const formattedVersions = versions.map(v => {
        const r = resumes.find(r => r._id.toString() === v.resumeId.toString())
        const analysis = analyses.find(a => a.versionId?.toString() === v._id.toString())
        return {
            id: v._id,
            resumeId: v.resumeId,
            label: v.label || `V${v.versionNumber}`,
            resumeTitle: r?.title || "Unknown Resume",
            sourceType: v.sourceType || "upload",
            createdAt: v.createdAt,
            score: analysis?.atsScore || null
        }
    })

    const uploads = versions.filter(v => v.sourceType !== "rewrite").length
    const rewrites = versions.filter(v => v.sourceType === "rewrite").length

    return {
        versions: formattedVersions,
        totals: {
            all: versions.length,
            uploads,
            rewrites
        }
    }
}

export default {
    getDashboardStats,
    getInsights,
    getActivityHistory,
    getAllVersions
}
