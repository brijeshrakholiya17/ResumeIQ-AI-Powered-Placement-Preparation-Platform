/**
 * Utility functions for deterministic job search and multi-category filtering.
 */

function normalizeText(str) {
    if (!str) return ""
    return String(str)
        .toLowerCase()
        .trim()
        .replace(/\s+/g, " ")
}

/**
 * Expand known technology variations, acronyms, and common synonyms.
 */
function expandSearchTerms(term) {
    const normalized = normalizeText(term)
    const synonyms = [normalized]

    if (normalized === "node.js" || normalized === "nodejs" || normalized === "node js" || normalized === "node") {
        synonyms.push("node.js", "nodejs", "node js", "node")
    } else if (normalized === "react" || normalized === "react.js" || normalized === "reactjs" || normalized === "react js") {
        synonyms.push("react", "react.js", "reactjs", "react js")
    } else if (normalized === "vue" || normalized === "vue.js" || normalized === "vuejs" || normalized === "vue js") {
        synonyms.push("vue", "vue.js", "vuejs", "vue js")
    } else if (normalized === "next" || normalized === "next.js" || normalized === "nextjs" || normalized === "next js") {
        synonyms.push("next.js", "nextjs", "next js")
    } else if (normalized === "nest" || normalized === "nest.js" || normalized === "nestjs" || normalized === "nest js") {
        synonyms.push("nest.js", "nestjs", "nest js")
    } else if (normalized === "c++" || normalized === "cpp") {
        synonyms.push("c++", "cpp")
    } else if (normalized === "c#" || normalized === "csharp") {
        synonyms.push("c#", "csharp")
    } else if (normalized === ".net" || normalized === "dotnet") {
        synonyms.push(".net", "dotnet")
    } else if (normalized === "ci/cd" || normalized === "cicd") {
        synonyms.push("ci/cd", "cicd", "ci cd")
    } else if (normalized === "remote" || normalized === "wfh" || normalized === "work from home") {
        synonyms.push("remote", "wfh", "work from home", "telecommute", "worldwide")
    } else if (normalized === "genai" || normalized === "gen ai" || normalized === "generative ai") {
        synonyms.push("genai", "gen ai", "generative ai")
    } else if (normalized === "ml" || normalized === "machine learning") {
        synonyms.push("ml", "machine learning")
    } else if (normalized === "ai" || normalized === "artificial intelligence") {
        synonyms.push("ai", "artificial intelligence")
    } else if (normalized === "ts" || normalized === "typescript") {
        synonyms.push("typescript", "ts")
    } else if (normalized === "js" || normalized === "javascript") {
        synonyms.push("javascript", "js")
    }

    return Array.from(new Set(synonyms))
}

/**
 * Check if a specific search token or its synonyms match within normalized text.
 * Respects strict word boundaries (e.g., 'java' must not match 'javascript').
 */
function matchTokenInText(token, text) {
    if (!token || !text) return false
    const normText = text.toLowerCase()
    const synonyms = expandSearchTerms(token)

    for (const syn of synonyms) {
        // Special case: java vs javascript
        if (syn === "java") {
            // Must match "java" as a standalone word not immediately followed by "script"
            const javaRegex = /(?:^|[^a-zA-Z0-9_])java(?![a-zA-Z0-9_]|script)(?:$|[^a-zA-Z0-9_])/i
            if (javaRegex.test(normText)) return true
            continue
        }

        // Special case: js (must not match .js extension or node.js/vue.js)
        if (syn === "js") {
            const standaloneJsRegex = /(?:^|[\s,(/])js(?=$|[\s,)/!?;:])/i
            if (standaloneJsRegex.test(normText)) return true
            continue
        }

        // Special symbols that regex \b does not handle
        if (syn === "c++") {
            if (/(?:^|\s|[^\w])c\+\+(?:$|\s|[^\w])/i.test(normText)) return true
            continue
        }
        if (syn === "c#") {
            if (/(?:^|\s|[^\w])c#(?:$|\s|[^\w])/i.test(normText)) return true
            continue
        }
        if (syn === ".net") {
            if (/(?:^|\s|[^\w])\.net(?:$|\s|[^\w])/i.test(normText)) return true
            continue
        }

        // Multi-word synonyms
        if (syn.includes(" ")) {
            if (normText.includes(syn)) return true
        }

        // Default word-boundary token matching
        const escaped = syn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        const boundaryRegex = new RegExp(`(?:^|[^a-zA-Z0-9_])${escaped}(?:$|[^a-zA-Z0-9_])`, "i")
        if (boundaryRegex.test(normText)) return true
    }

    return false
}

/**
 * Construct composite searchable text from a job's canonical fields.
 */
export function buildSearchableText(job) {
    const parts = [
        job.title || "",
        job.company || "",
        job.location || "",
        job.isRemote ? "remote wfh work from home worldwide" : "onsite in-office",
        job.employmentType || "",
        job.salary || "",
        job.source || "",
        job.description || "",
        Array.isArray(job.tags) ? job.tags.join(" ") : "",
        Array.isArray(job.matchedSkills) ? job.matchedSkills.join(" ") : "",
    ]
    return parts.filter(Boolean).join(" ")
}

/**
 * Determine if a job matches a search query using multi-term token-aware semantics.
 */
export function jobMatchesSearch(job, searchQuery) {
    if (!searchQuery || !searchQuery.trim()) return true
    const q = searchQuery.trim()
    const searchableText = buildSearchableText(job)
    const normSearchable = searchableText.toLowerCase()

    // 1. Direct exact phrase match (e.g. "Full Stack Developer", "Machine Learning")
    if (normSearchable.includes(q.toLowerCase())) {
        // If single word query is 'java', enforce boundary so it doesn't match 'javascript'
        if (q.toLowerCase() === "java") {
            return matchTokenInText("java", searchableText)
        }
        return true
    }

    // 2. Tokenize query by whitespace and require ALL tokens to be matched across searchable fields
    const tokens = q
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t.length > 0)

    if (tokens.length === 0) return true

    return tokens.every((token) => matchTokenInText(token, searchableText))
}

/**
 * Standardize employment type strings to normalized keys.
 */
export function normalizeEmploymentType(job) {
    const raw = `${job.employmentType || ""} ${job.title || ""} ${job.description || ""}`.toLowerCase()
    const types = []
    if (/full[- ]?time/i.test(raw)) types.push("full-time")
    if (/part[- ]?time/i.test(raw)) types.push("part-time")
    if (/contract|freelance|consultant/i.test(raw)) types.push("contract")
    if (/intern|trainee|fresher|internship/i.test(raw)) types.push("internship")
    return types
}

/**
 * Standardize experience level to normalized keys.
 */
export function normalizeExperienceLevel(job) {
    const combined = `${job.title || ""} ${job.description || ""}`.toLowerCase()
    const isSenior = /senior|sr\b|lead|principal|staff|architect|director|head|5\+\s*years?/i.test(combined)
    const isEntry = /entry|fresher|junior|associate|graduate|intern|0-2\s*years?|recent grad/i.test(combined)
    const isMid = (!isSenior && !isEntry) || /mid[- ]?level|intermediate|sde-?2|sde ii|developer ii|2-5\s*years?/i.test(combined)

    const levels = []
    if (isSenior) levels.push("senior")
    if (isMid) levels.push("mid")
    if (isEntry) levels.push("entry")
    return levels
}

/**
 * Filter a job item by multi-category filter constraints.
 * Logic: AND across categories, OR within same category multi-selections.
 */
export function jobMatchesFilters(job, filters = {}) {
    const {
        workMode = "all",
        employmentType = [],
        experienceLevel = [],
        minScore = 0,
        source = [],
    } = filters

    // 1. Work Mode (Remote / Onsite / All)
    if (workMode && workMode !== "all") {
        const isJobRemote = Boolean(job.isRemote) || /remote|wfh|worldwide|anywhere|telecommute/i.test(job.location || "")
        if (workMode === "remote" && !isJobRemote) return false
        if (workMode === "onsite" && isJobRemote) return false
    }

    // 2. Employment Type (OR within category)
    const empList = Array.isArray(employmentType)
        ? employmentType.filter(Boolean)
        : (employmentType ? [employmentType] : []).filter((t) => t !== "all")

    if (empList.length > 0) {
        const jobTypes = normalizeEmploymentType(job)
        const matchesEmp = empList.some((wanted) => jobTypes.includes(wanted.toLowerCase()))
        if (!matchesEmp) return false
    }

    // 3. Experience Level (OR within category)
    const expList = Array.isArray(experienceLevel)
        ? experienceLevel.filter(Boolean)
        : (experienceLevel ? [experienceLevel] : []).filter((l) => l !== "all")

    if (expList.length > 0) {
        const jobLevels = normalizeExperienceLevel(job)
        const matchesExp = expList.some((wanted) => jobLevels.includes(wanted.toLowerCase()))
        if (!matchesExp) return false
    }

    // 4. Minimum Match Score (Inclusive threshold)
    if (minScore && Number(minScore) > 0) {
        const score = Number(job.matchScore) || 0
        if (score < Number(minScore)) return false
    }

    // 5. Source / Provider (OR within category)
    const sourceList = Array.isArray(source)
        ? source.filter(Boolean)
        : (source ? [source] : []).filter((s) => s !== "all")

    if (sourceList.length > 0) {
        const jobSource = (job.source || "").toLowerCase()
        const matchesSource = sourceList.some((wanted) => jobSource === wanted.toLowerCase())
        if (!matchesSource) return false
    }

    return true
}

export default {
    normalizeText,
    expandSearchTerms,
    matchTokenInText,
    buildSearchableText,
    jobMatchesSearch,
    normalizeEmploymentType,
    normalizeExperienceLevel,
    jobMatchesFilters,
}
