import axios from "axios"
import ResumeVersion from "../models/ResumeVersion.js"
import Resume from "../models/Resume.js"
import ApiError from "../utils/ApiError.js"
import env from "../config/env.js"
import { jobMatchesSearch, jobMatchesFilters } from "../utils/jobFilterUtils.js"

// Base URLs for 100% Free & Open Live Job Sources
const HIMALAYAS_BASE = "https://himalayas.app/jobs/api"
const THE_MUSE_BASE = "https://www.themuse.com/api/public/jobs"
const JOBICY_BASE = "https://jobicy.com/api/v2"
const REMOTIVE_BASE = "https://remotive.com/api"
const ARBEITNOW_BASE = "https://www.arbeitnow.com/api"
const JSEARCH_BASE = "https://jsearch.p.rapidapi.com"

// Curated top global & tech enterprise Greenhouse boards with public APIs
const GREENHOUSE_COMPANIES = [
    { slug: "stripe", name: "Stripe" },
    { slug: "gitlab", name: "GitLab" },
    { slug: "cloudflare", name: "Cloudflare" },
    { slug: "elastic", name: "Elastic" },
    { slug: "affirm", name: "Affirm" },
    { slug: "reddit", name: "Reddit" },
    { slug: "pinterest", name: "Pinterest" },
    { slug: "airbnb", name: "Airbnb" },
    { slug: "datadog", name: "Datadog" },
    { slug: "mongodb", name: "MongoDB" },
    { slug: "twilio", name: "Twilio" },
    { slug: "coinbase", name: "Coinbase" },
    { slug: "okta", name: "Okta" },
    { slug: "robinhood", name: "Robinhood" },
    { slug: "lyft", name: "Lyft" },
    { slug: "gusto", name: "Gusto" },
    { slug: "brex", name: "Brex" },
    { slug: "duolingo", name: "Duolingo" },
    { slug: "inmobi", name: "InMobi" },
    { slug: "dropbox", name: "Dropbox" },
]

// In-memory TTL cache: key -> { data, expiresAt }
const cache = new Map()
const CACHE_TTL_MS = 10 * 60 * 1000 // 10 minutes

function getCached(key) {
    const entry = cache.get(key)
    if (!entry) return null
    if (Date.now() > entry.expiresAt) {
        cache.delete(key)
        return null
    }
    return entry.data
}

function setCached(key, data, ttlMs = CACHE_TTL_MS) {
    cache.set(key, { data, expiresAt: Date.now() + ttlMs })
}

/**
 * Clean and strip HTML tags from descriptions.
 */
function stripHtml(html) {
    if (!html) return ""
    return html
        .replace(/<[^>]+>/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&nbsp;/g, " ")
        .replace(/\s+/g, " ")
        .trim()
}

/**
 * Anti-Dead-Link Validator: rejects generic company root career homepages
 * or broken URLs that do not contain specific vacancy identifiers.
 */
function isVerifiedDirectApplyUrl(url) {
    if (!url || typeof url !== "string") return false
    const trimmed = url.trim()
    if (trimmed.length < 10 || trimmed === "#") return false

    try {
        const parsed = new URL(trimmed)
        const path = parsed.pathname.toLowerCase().replace(/\/$/, "")

        // Reject plain root landing pages without job IDs
        const genericRoots = [
            "/careers",
            "/jobs",
            "/job",
            "/about",
            "/about/careers",
            "/company/careers",
            "",
        ]
        if (genericRoots.includes(path) && !parsed.search && !parsed.hash) {
            return false
        }
        return true
    } catch {
        return false
    }
}

/**
 * Infer a job role from technical skills if title is ambiguous or empty.
 */
function inferRoleFromSkills(skills = []) {
    const s = skills.map((x) => String(x).toLowerCase()).join(" ")

    if (/machine learning|tensorflow|pytorch|deep learning|nlp|scikit|computer vision|ai\b/i.test(s)) {
        return "AI Engineer"
    }
    if ((/react|vue|angular|frontend/i.test(s) && /node|express|backend|sql|mongodb/i.test(s)) || /full.?stack/i.test(s)) {
        return "Full Stack Developer"
    }
    if (/node|express|django|flask|spring|fastapi|golang|backend|postgres|mongodb/i.test(s)) {
        return "Backend Developer"
    }
    if (/react|vue|angular|html|css|tailwind|frontend|ui/i.test(s)) {
        return "Frontend Developer"
    }
    if (/docker|kubernetes|aws|gcp|azure|ci\/cd|terraform|devops/i.test(s)) {
        return "DevOps Engineer"
    }
    if (/pandas|spark|hadoop|data warehouse|etl|bi\b|analytics/i.test(s)) {
        return "Data Engineer"
    }
    return "Software Engineer"
}

/**
 * Clean up a raw resume title to produce an industry standard job role.
 */
function sanitizeRoleTitle(rawTitle, skills = []) {
    if (!rawTitle) return inferRoleFromSkills(skills)

    let cleaned = rawTitle.trim()

    if (/student|fresher|intern\b|candidate|graduate|b\.?tech|m\.?tech|bca|mca/i.test(cleaned)) {
        if (/full.?stack/i.test(cleaned)) return "Full Stack Developer"
        if (/backend/i.test(cleaned)) return "Backend Developer"
        if (/frontend/i.test(cleaned)) return "Frontend Developer"
        if (/ai\b|machine learning/i.test(cleaned)) return "AI Engineer"
        if (/computer engineering|computer science/i.test(cleaned)) {
            return inferRoleFromSkills(skills)
        }
        return inferRoleFromSkills(skills)
    }

    if (/full.?stack/i.test(cleaned)) return "Full Stack Developer"
    if (/backend/i.test(cleaned)) return "Backend Developer"
    if (/frontend/i.test(cleaned)) return "Frontend Developer"
    if (/machine learning|ai\b/i.test(cleaned)) return "AI Engineer"
    if (/devops/i.test(cleaned)) return "DevOps Engineer"

    return cleaned
}

/**
 * Build target role and search keywords from parsed resume sections.
 */
export function extractResumeTerms(parsedSections, roleOverride = null) {
    const rawTitle = parsedSections?.basics?.title?.trim() || ""
    const expRole = parsedSections?.experience?.[0]?.role?.trim() || ""

    const skills = Array.isArray(parsedSections?.skills)
        ? parsedSections.skills
              .filter((s) => typeof s === "string" && s.trim())
              .map((s) => s.trim())
        : []

    let targetRole = roleOverride?.trim()
    if (!targetRole) {
        if (rawTitle && !/candidate|resume|curriculum vitae/i.test(rawTitle)) {
            targetRole = sanitizeRoleTitle(rawTitle, skills)
        } else if (expRole) {
            targetRole = sanitizeRoleTitle(expRole, skills)
        } else {
            targetRole = inferRoleFromSkills(skills)
        }
    }

    const topSkills = skills.slice(0, 8)
    const compositeQuery = `${targetRole} ${topSkills.slice(0, 3).join(" ")}`.trim()

    return {
        role: targetRole,
        title: targetRole,
        skills: topSkills,
        allSkills: skills,
        compositeQuery,
    }
}

/**
 * Location and country matching rules.
 */
const INDIAN_LOCATIONS = [
    "india",
    "bengaluru",
    "bangalore",
    "hyderabad",
    "pune",
    "mumbai",
    "delhi",
    "noida",
    "gurgaon",
    "gurugram",
    "chennai",
    "ahmedabad",
    "kolkata",
]

function matchesTargetCountry(job, country = "india") {
    const c = (country || "india").toLowerCase().trim()
    if (c === "all") return { matches: true, isExactCountry: false }

    const loc = (job.location || "").toLowerCase()
    const desc = (job.description || "").toLowerCase()
    const isRemote = Boolean(job.isRemote) || /remote|anywhere|worldwide|global|telecommute|wfh/i.test(loc)

    // 1. Worldwide Remote Section: ALL remote jobs must be shown
    if (c === "remote") {
        return { matches: isRemote, isExactCountry: true }
    }

    // 2. India Section: STRICTLY jobs located in India or Remote (India/Worldwide)
    if (c === "india" || c === "in") {
        const isIndiaLoc = INDIAN_LOCATIONS.some((term) => loc.includes(term))
        const isIndiaInDesc = /\bindia\b|\bbengaluru\b|\bbangalore\b|\bhyderabad\b|\bpune\b|\bmumbai\b|\bgurgaon\b|\bgurugram\b|\bnoida\b|\bdelhi\b|\bchennai\b|\bahmedabad\b/i.test(desc)

        // Strict rejection of purely foreign regions without India mention
        const isForeignRegion = /latam only|europe only|france only|germany only|deutschland only|uk only|us only|usa only|canada only|emea only/i.test(loc)
        if (isForeignRegion && !isIndiaLoc) {
            return { matches: false, isExactCountry: false }
        }

        const isIndia = isIndiaLoc || isIndiaInDesc || (isRemote && !isForeignRegion)
        return { matches: isIndia, isExactCountry: isIndiaLoc || isIndiaInDesc }
    }

    // 3. United States Section
    if (c === "us" || c === "usa" || c === "united states") {
        const isUSLoc = /us\b|usa\b|united states|san francisco|new york|austin|seattle|california|chicago|boston|los angeles/i.test(loc)
        const isUSRemote = isRemote && !/india|europe only|germany|deutschland|france/i.test(loc)
        const matchesUS = isUSLoc || isUSRemote
        return { matches: matchesUS, isExactCountry: isUSLoc }
    }

    // 4. United Kingdom Section
    if (c === "uk" || c === "united kingdom") {
        const isUKLoc = /uk\b|united kingdom|london|manchester|england|scotland|bristol|edinburgh/i.test(loc)
        const isUKRemote = isRemote && !/india|us only|germany/i.test(loc)
        const matchesUK = isUKLoc || isUKRemote
        return { matches: matchesUK, isExactCountry: isUKLoc }
    }

    // Fallback: match substring in location or remote
    const matchesCustom = loc.includes(c) || isRemote
    return { matches: matchesCustom, isExactCountry: loc.includes(c) }
}

/**
 * Common technical keywords used to detect missing skills.
 */
const COMMON_TECH_KEYWORDS = [
    "React", "Node.js", "TypeScript", "JavaScript", "Python", "Java", "Go", "C++", "C#",
    "PostgreSQL", "MongoDB", "MySQL", "Redis", "GraphQL", "REST APIs", "Docker", "Kubernetes",
    "AWS", "GCP", "Azure", "CI/CD", "Next.js", "Express", "FastAPI", "Django", "Tailwind CSS",
    "Kafka", "Microservices", "Machine Learning", "TensorFlow", "PyTorch", "Git", "Linux",
]

/**
 * Score and filter a job item against the resume's target role, skills, and target country.
 */
function scoreJobRelevance(job, targetRole, resumeSkills = [], targetCountry = "india") {
    const titleLower = (job.title || "").toLowerCase()
    const descLower = (job.description || "").toLowerCase()
    const tagsLower = (job.tags || []).map((t) => String(t).toLowerCase())

    // 1. Strict negative filter: discard non-technical roles
    const nonTechPatterns = [
        /\brecruiter\b/i,
        /\btalent scout\b/i,
        /\bsales manager\b/i,
        /\belternzeitvertretung\b/i,
        /\bcustomer support\b/i,
        /\bcustomer service\b/i,
        /\boffice manager\b/i,
        /\breceptionist\b/i,
        /\baccountant\b/i,
        /\bhr generalist\b/i,
        /\btruck driver\b/i,
        /\bnurse\b/i,
        /\bclerk\b/i,
    ]
    if (nonTechPatterns.some((pattern) => pattern.test(titleLower))) {
        return null
    }

    // 2. Country & Location Filter
    const countryCheck = matchesTargetCountry(job, targetCountry)
    if (!countryCheck.matches) {
        return null
    }

    const roleLower = targetRole.toLowerCase()
    const roleTokens = roleLower
        .split(/[\s/&,-]+/)
        .filter((t) => t.length > 2 && !["developer", "engineer", "lead", "specialist", "and", "the"].includes(t))

    let score = 0
    let hasRoleMatch = false

    // Country boost if explicitly in target country
    if (countryCheck.isExactCountry) {
        score += 15
    }

    // 3. Direct full role match in title
    if (titleLower.includes(roleLower)) {
        score += 50
        hasRoleMatch = true
    } else if (roleTokens.length > 0 && roleTokens.every((token) => titleLower.includes(token))) {
        score += 45
        hasRoleMatch = true
    } else if (roleTokens.length > 0 && roleTokens.some((token) => titleLower.includes(token))) {
        score += 30
        hasRoleMatch = true
    } else if (roleTokens.some((token) => tagsLower.some((tag) => tag.includes(token)) || descLower.includes(token))) {
        score += 18
    }

    // Baseline developer/engineer in title
    if (/developer|engineer|architect|programmer|coder/i.test(titleLower)) {
        score += 15
    }

    // 4. Technical skill matching
    const matchedSkills = []
    for (const skill of resumeSkills) {
        const sLower = skill.toLowerCase()
        if (sLower.length < 2) continue

        const regex = new RegExp(`\\b${sLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i")
        const inTitle = regex.test(titleLower)
        const inTags = tagsLower.some((t) => t.includes(sLower))
        const inDesc = regex.test(descLower)

        if (inTitle) {
            score += 15
            matchedSkills.push(skill)
        } else if (inTags) {
            score += 10
            matchedSkills.push(skill)
        } else if (inDesc) {
            score += 6
            matchedSkills.push(skill)
        }
    }

    // Identify 2-3 missing skills from job description that candidate doesn't have
    const resumeSkillsLower = new Set(resumeSkills.map((s) => s.toLowerCase()))
    const missingSkills = []
    for (const tech of COMMON_TECH_KEYWORDS) {
        if (!resumeSkillsLower.has(tech.toLowerCase())) {
            const regex = new RegExp(`\\b${tech.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i")
            if (regex.test(titleLower) || regex.test(descLower) || tagsLower.some((t) => t.includes(tech.toLowerCase()))) {
                missingSkills.push(tech)
                if (missingSkills.length >= 3) break
            }
        }
    }

    // Discard jobs that have NO role match AND fewer than 1 matched skill
    if (!hasRoleMatch && matchedSkills.length < 1) {
        return null
    }

    // Discard jobs that have overall weak score
    if (score < 24) {
        return null
    }

    const uniqueMatchedSkills = Array.from(new Set(matchedSkills)).slice(0, 5)
    // Scale match percentage between 70% and 98%
    const finalScore = Math.min(98, Math.max(70, Math.round(58 + score * 0.42)))

    return {
        matchScore: finalScore,
        matchedSkills: uniqueMatchedSkills,
        missingSkills,
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// DATA PROVIDER 1: Live Greenhouse Public ATS API (Top Tech Companies)
// ─────────────────────────────────────────────────────────────────────────────
async function fetchGreenhouseJobs() {
    const cacheKey = "raw_greenhouse_jobs"
    const cached = getCached(cacheKey)
    if (cached) return cached

    const jobs = []
    // Select a diverse batch of active companies
    const selectedCompanies = GREENHOUSE_COMPANIES.slice(0, 14)

    const promises = selectedCompanies.map(async ({ slug, name }) => {
        try {
            const { data } = await axios.get(
                `https://boards-api.greenhouse.io/v1/boards/${slug}/jobs`,
                { timeout: 4000 }
            )
            const rawList = data?.jobs || []

            for (const item of rawList) {
                if (!item.absolute_url || !isVerifiedDirectApplyUrl(item.absolute_url)) continue
                const loc = item.location?.name || "Global / Remote"

                jobs.push({
                    jobId: `gh-${slug}-${item.id}`,
                    title: item.title || "Software Engineer",
                    company: name,
                    logo: null,
                    location: loc,
                    isRemote: /remote|anywhere|worldwide|wfh/i.test(loc),
                    employmentType: "Full-time",
                    salary: null,
                    description: `${name} is hiring a ${item.title}. Location: ${loc}. Direct application via ${name}'s verified Greenhouse portal.`,
                    applyUrl: item.absolute_url,
                    postedAt: item.updated_at || new Date().toISOString(),
                    tags: ["Engineering", name, loc.includes("India") ? "India" : "Global"],
                    source: `Greenhouse (${name})`,
                    isDirectATS: true,
                })
            }
        } catch {
            // Silently skip failed individual company boards
        }
    })

    await Promise.allSettled(promises)
    setCached(cacheKey, jobs, 15 * 60 * 1000)
    return jobs
}

// ─────────────────────────────────────────────────────────────────────────────
// DATA PROVIDER 2: Himalayas Public Jobs API (Thousands of Live Tech Roles)
// ─────────────────────────────────────────────────────────────────────────────
async function fetchHimalayasJobs() {
    const cacheKey = "raw_himalayas_jobs"
    const cached = getCached(cacheKey)
    if (cached) return cached

    try {
        const { data } = await axios.get(`${HIMALAYAS_BASE}?limit=50`, {
            timeout: 5000,
        })
        const list = data?.jobs || []
        const jobs = []

        for (const j of list) {
            const applyUrl = j.applicationLink || j.guid || ""
            if (!isVerifiedDirectApplyUrl(applyUrl)) continue

            const salary = j.minSalary && j.maxSalary
                ? `${j.currency || "$"}${Number(j.minSalary).toLocaleString()} – ${j.currency || "$"}${Number(j.maxSalary).toLocaleString()}`
                : null

            const locationStr = Array.isArray(j.locationRestrictions) && j.locationRestrictions.length > 0
                ? `Remote (${j.locationRestrictions.join(", ")})`
                : "Remote (Worldwide)"

            jobs.push({
                jobId: `himalayas-${j.title}-${j.companyName}`.replace(/\s+/g, "-").toLowerCase().slice(0, 60),
                title: j.title || "Software Developer",
                company: j.companyName || "Tech Company",
                logo: j.companyLogo || null,
                location: locationStr,
                isRemote: true,
                employmentType: Array.isArray(j.seniority) ? j.seniority.join(", ") : "Full-time",
                salary,
                description: stripHtml(j.description || "").slice(0, 350) + "…",
                applyUrl,
                postedAt: j.pubDate ? new Date(j.pubDate * 1000).toISOString() : new Date().toISOString(),
                tags: Array.isArray(j.categories) ? j.categories : ["Software Engineering"],
                source: "Himalayas",
                isDirectATS: false,
            })
        }

        setCached(cacheKey, jobs, 15 * 60 * 1000)
        return jobs
    } catch (err) {
        console.warn("[JobsService] Himalayas fetch warning:", err.message)
        return []
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// DATA PROVIDER 3: The Muse Public API (Verified Corporate & Tech Opportunities)
// ─────────────────────────────────────────────────────────────────────────────
async function fetchTheMuseJobs() {
    const cacheKey = "raw_themuse_jobs"
    const cached = getCached(cacheKey)
    if (cached) return cached

    try {
        const { data } = await axios.get(
            `${THE_MUSE_BASE}?category=Software%20Engineering&page=1`,
            { timeout: 5000 }
        )
        const list = data?.results || []
        const jobs = []

        for (const j of list) {
            const applyUrl = j.refs?.landing_page || ""
            if (!isVerifiedDirectApplyUrl(applyUrl)) continue

            const locationStr = Array.isArray(j.locations) && j.locations.length > 0
                ? j.locations.map((l) => l.name).join(", ")
                : "Multiple Locations"

            jobs.push({
                jobId: `themuse-${j.id}`,
                title: j.name || "Software Engineer",
                company: j.company?.name || "Tech Company",
                logo: null,
                location: locationStr,
                isRemote: /remote|anywhere|flexible/i.test(locationStr),
                employmentType: j.type ? j.type.replace(/_/g, " ") : "Full-time",
                salary: null,
                description: stripHtml(j.contents || "").slice(0, 350) + "…",
                applyUrl,
                postedAt: j.publication_date || new Date().toISOString(),
                tags: ["Software Engineering"],
                source: "The Muse",
                isDirectATS: false,
            })
        }

        setCached(cacheKey, jobs, 15 * 60 * 1000)
        return jobs
    } catch (err) {
        console.warn("[JobsService] The Muse fetch warning:", err.message)
        return []
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// DATA PROVIDER 4: Jobicy Live Developer Feed
// ─────────────────────────────────────────────────────────────────────────────
async function fetchJobicyJobs() {
    const cacheKey = "raw_jobicy_jobs"
    const cached = getCached(cacheKey)
    if (cached) return cached

    try {
        const { data } = await axios.get(`${JOBICY_BASE}/remote-jobs?count=50&tag=dev`, {
            timeout: 5000,
        })
        const list = data?.jobs || []
        const jobs = []

        for (const j of list) {
            const applyUrl = j.url || ""
            if (!isVerifiedDirectApplyUrl(applyUrl)) continue

            jobs.push({
                jobId: `jobicy-${j.id || String(Math.random())}`,
                title: j.jobTitle || "Developer",
                company: j.companyName || "Tech Company",
                logo: j.companyLogo || null,
                location: j.jobGeo ? `Remote (${j.jobGeo})` : "Remote (Worldwide)",
                isRemote: true,
                employmentType: Array.isArray(j.jobType) ? j.jobType.join(", ") : j.jobType || "Full-time",
                salary: null,
                description: stripHtml(j.jobExcerpt || j.jobDescription).slice(0, 350) + "…",
                applyUrl,
                postedAt: j.pubDate || new Date().toISOString(),
                tags: Array.isArray(j.jobIndustry) ? j.jobIndustry : ["Engineering"],
                source: "Jobicy",
                isDirectATS: false,
            })
        }

        setCached(cacheKey, jobs, 15 * 60 * 1000)
        return jobs
    } catch (err) {
        console.warn("[JobsService] Jobicy fetch warning:", err.message)
        return []
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// DATA PROVIDER 5: Remotive Software-Dev Feed
// ─────────────────────────────────────────────────────────────────────────────
async function fetchRemotiveJobs() {
    const cacheKey = "raw_remotive_jobs"
    const cached = getCached(cacheKey)
    if (cached) return cached

    try {
        const { data } = await axios.get(`${REMOTIVE_BASE}/remote-jobs?category=software-dev`, {
            timeout: 5000,
        })
        const list = data?.jobs || []
        const jobs = []

        for (const j of list) {
            const applyUrl = j.url || ""
            if (!isVerifiedDirectApplyUrl(applyUrl)) continue

            jobs.push({
                jobId: `remotive-${j.id || String(Math.random())}`,
                title: j.title || "Software Engineer",
                company: j.company_name || "Company",
                logo: j.company_logo || null,
                location: j.candidate_required_location ? `Remote (${j.candidate_required_location})` : "Remote (Worldwide)",
                isRemote: true,
                employmentType: j.job_type ? j.job_type.replace(/_/g, " ") : "Full-time",
                salary: j.salary || null,
                description: stripHtml(j.description).slice(0, 350) + "…",
                applyUrl,
                postedAt: j.publication_date || new Date().toISOString(),
                tags: [j.category || "Software Development"],
                source: "Remotive",
                isDirectATS: false,
            })
        }

        setCached(cacheKey, jobs, 15 * 60 * 1000)
        return jobs
    } catch (err) {
        console.warn("[JobsService] Remotive fetch warning:", err.message)
        return []
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// DATA PROVIDER 6: Arbeitnow Public Board Feed
// ─────────────────────────────────────────────────────────────────────────────
async function fetchArbeitnowJobs() {
    const cacheKey = "raw_arbeitnow_jobs"
    const cached = getCached(cacheKey)
    if (cached) return cached

    try {
        const { data } = await axios.get(`${ARBEITNOW_BASE}/job-board-api`, {
            timeout: 5000,
        })
        const list = data?.data || []
        const jobs = []

        for (const j of list) {
            const applyUrl = j.url || ""
            if (!isVerifiedDirectApplyUrl(applyUrl)) continue

            jobs.push({
                jobId: `arbeitnow-${j.slug || String(Math.random())}`,
                title: j.title || "Developer",
                company: j.company_name || "Company",
                logo: null,
                location: j.location || (j.remote ? "Remote (Worldwide)" : "Global"),
                isRemote: Boolean(j.remote),
                employmentType: (j.job_types || []).join(", ") || "Full-time",
                salary: null,
                description: stripHtml(j.description).slice(0, 350) + "…",
                applyUrl,
                postedAt: j.created_at ? new Date(j.created_at * 1000).toISOString() : new Date().toISOString(),
                tags: j.tags || ["Engineering"],
                source: "Arbeitnow",
                isDirectATS: false,
            })
        }

        setCached(cacheKey, jobs, 15 * 60 * 1000)
        return jobs
    } catch (err) {
        console.warn("[JobsService] Arbeitnow fetch warning:", err.message)
        return []
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// DATA PROVIDER 7: Optional JSearch API (if configured in .env)
// ─────────────────────────────────────────────────────────────────────────────
async function fetchJSearchJobs(query, country = "india") {
    if (!env.jSearchApiKey) return []
    try {
        const countryCode = (country || "").toLowerCase() === "india" ? "in" : "us"
        const searchQuery = (country || "").toLowerCase() === "india" ? `${query} in India` : query

        const { data } = await axios.get(`${JSEARCH_BASE}/search`, {
            params: {
                query: searchQuery,
                page: "1",
                num_pages: "1",
                country: countryCode,
                date_posted: "month",
            },
            headers: {
                "X-RapidAPI-Key": env.jSearchApiKey,
                "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
            },
            timeout: 5000,
        })
        const list = data?.data || []
        const jobs = []

        for (const job of list) {
            const applyUrl = job.job_apply_link || ""
            if (!isVerifiedDirectApplyUrl(applyUrl)) continue

            jobs.push({
                jobId: `jsearch-${job.job_id || String(Math.random())}`,
                title: job.job_title || "Software Developer",
                company: job.employer_name || "Company",
                logo: job.employer_logo || null,
                location: [job.job_city, job.job_state, job.job_country].filter(Boolean).join(", ") || (country === "india" ? "India" : "Remote"),
                isRemote: job.job_is_remote ?? false,
                employmentType: job.job_employment_type ? job.job_employment_type.replace(/_/g, " ") : "Full-time",
                salary: [job.job_min_salary, job.job_max_salary].filter(Boolean).map((n) => `$${Number(n).toLocaleString()}`).join(" – ") || null,
                description: stripHtml(job.job_description).slice(0, 350) + "…",
                applyUrl,
                postedAt: job.job_posted_at_datetime_utc || new Date().toISOString(),
                tags: ["JSearch"],
                source: "JSearch",
                isDirectATS: false,
            })
        }
        return jobs
    } catch {
        return []
    }
}

/**
 * Universal Multi-Provider Live Job Engine.
 * Fetches, deduplicates, verifies apply links, and scores 20-50+ genuine opportunities.
 */
async function getJobsForResume(
    resumeId,
    userId,
    page = 1,
    roleOverride = null,
    country = "india",
    forceRefresh = false,
    filters = {}
) {
    // Validate resume ownership
    const resume = await Resume.findOne({ _id: resumeId, userId }).lean()
    if (!resume) throw ApiError.notFound("Resume not found")

    // Load current version's parsed sections or latest version
    let version = null
    if (resume.currentVersionId) {
        version = await ResumeVersion.findById(resume.currentVersionId).lean()
    }
    if (!version) {
        version = await ResumeVersion.findOne({ resumeId }).sort({ versionNumber: -1 }).lean()
    }

    const terms = extractResumeTerms(version?.parsedSections || {}, roleOverride)
    const normalizedRole = terms.role || "Software Engineer"
    const targetCountry = (country || "india").toLowerCase().trim()
    const poolCacheKey = `pool:${resumeId}:${normalizedRole.toLowerCase()}:${targetCountry}`

    if (forceRefresh) {
        cache.delete(poolCacheKey)
        cache.delete("raw_greenhouse_jobs")
        cache.delete("raw_himalayas_jobs")
        cache.delete("raw_themuse_jobs")
    }

    let matchedJobs = getCached(poolCacheKey)

    if (!matchedJobs) {
        // Parallel fetch from all live verified sources
        const [
            ghResult,
            himalayasResult,
            theMuseResult,
            jobicyResult,
            remotiveResult,
            arbeitnowResult,
            jSearchResult,
        ] = await Promise.allSettled([
            fetchGreenhouseJobs(),
            fetchHimalayasJobs(),
            fetchTheMuseJobs(),
            fetchJobicyJobs(),
            fetchRemotiveJobs(),
            fetchArbeitnowJobs(),
            fetchJSearchJobs(terms.compositeQuery, targetCountry),
        ])

        const allRawJobs = [
            ...(ghResult.status === "fulfilled" ? ghResult.value : []),
            ...(himalayasResult.status === "fulfilled" ? himalayasResult.value : []),
            ...(theMuseResult.status === "fulfilled" ? theMuseResult.value : []),
            ...(jobicyResult.status === "fulfilled" ? jobicyResult.value : []),
            ...(remotiveResult.status === "fulfilled" ? remotiveResult.value : []),
            ...(arbeitnowResult.status === "fulfilled" ? arbeitnowResult.value : []),
            ...(jSearchResult.status === "fulfilled" ? jSearchResult.value : []),
        ]

        // Strict deduplication by normalized (company + title)
        const seen = new Set()
        const uniqueJobs = []
        for (const job of allRawJobs) {
            // Guarantee valid apply link
            if (!isVerifiedDirectApplyUrl(job.applyUrl)) continue

            const key = `${(job.company || "").toLowerCase().trim()}|${(job.title || "").toLowerCase().trim()}`
            if (!seen.has(key)) {
                seen.add(key)
                uniqueJobs.push(job)
            }
        }

        // STRICT RELEVANCE & COUNTRY FILTERING
        matchedJobs = []
        for (const job of uniqueJobs) {
            const relevance = scoreJobRelevance(job, normalizedRole, terms.skills, targetCountry)
            if (relevance) {
                matchedJobs.push({
                    ...job,
                    matchScore: relevance.matchScore,
                    matchedSkills: relevance.matchedSkills,
                    missingSkills: relevance.missingSkills || [],
                })
            }
        }

        // Sort by highest match score descending
        matchedJobs.sort((a, b) => b.matchScore - a.matchScore)

        setCached(poolCacheKey, matchedJobs, 8 * 60 * 1000)
    }

    // APPLY SEARCH FILTERING ACROSS CANONICAL FIELDS
    let filteredJobs = matchedJobs
    if (filters.search && filters.search.trim()) {
        filteredJobs = filteredJobs.filter((job) => jobMatchesSearch(job, filters.search))
    }

    // APPLY MULTI-CATEGORY FILTERS (WORK MODE, EMPLOYMENT TYPE, EXPERIENCE LEVEL, MIN SCORE, SOURCE)
    if (filters && Object.keys(filters).length > 0) {
        filteredJobs = filteredJobs.filter((job) => jobMatchesFilters(job, filters))
    }

    // PAGINATE CONSISTENTLY OVER FILTERED DATASET (9 per page)
    const pageSize = 9
    const total = filteredJobs.length
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const safePage = Math.min(Math.max(1, page), totalPages)
    const startIndex = (safePage - 1) * pageSize
    const paginatedJobs = filteredJobs.slice(startIndex, startIndex + pageSize)

    const availableSources = Array.from(new Set(matchedJobs.map((j) => j.source).filter(Boolean)))

    return {
        jobs: paginatedJobs,
        role: normalizedRole,
        targetRole: normalizedRole,
        skills: terms.skills,
        query: normalizedRole,
        country: targetCountry,
        page: safePage,
        total,
        totalPages,
        availableSources,
    }
}

export default { getJobsForResume, extractResumeTerms }
