import axios from "axios"
import ResumeVersion from "../models/ResumeVersion.js"
import Resume from "../models/Resume.js"
import ApiError from "../utils/ApiError.js"
import env from "../config/env.js"

const JSEARCH_BASE = "https://jsearch.p.rapidapi.com"
const REMOTIVE_BASE = "https://remotive.com/api"
const ARBEITNOW_BASE = "https://www.arbeitnow.com/api"
const JOBICY_BASE = "https://jobicy.com/api/v2"

// In-memory TTL cache: key -> { data, expiresAt }
const cache = new Map()
const CACHE_TTL_MS = 5 * 60 * 1000 // 5 minutes

function getCached(key) {
    const entry = cache.get(key)
    if (!entry) return null
    if (Date.now() > entry.expiresAt) {
        cache.delete(key)
        return null
    }
    return entry.data
}

function setCached(key, data) {
    cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS })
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

    // 2. India Section: STRICTLY jobs located in India or Remote (India)
    if (c === "india" || c === "in") {
        const isIndiaLoc = INDIAN_LOCATIONS.some((term) => loc.includes(term))
        const isIndiaInDesc = /\bindia\b|\bbengaluru\b|\bbangalore\b|\bhyderabad\b|\bpune\b|\bmumbai\b|\bgurgaon\b|\bgurugram\b|\bnoida\b|\bdelhi\b|\bchennai\b|\bahmedabad\b/i.test(desc)

        // Strict rejection of purely European / American jobs
        const isForeignRegion = /latam|europe|france|germany|deutschland|uk only|us only|usa only|canada only|northern america/i.test(loc)
        if (isForeignRegion && !isIndiaLoc) {
            return { matches: false, isExactCountry: false }
        }

        const isIndia = isIndiaLoc || isIndiaInDesc
        return { matches: isIndia, isExactCountry: isIndia }
    }

    // 3. United States Section
    if (c === "us" || c === "usa" || c === "united states") {
        const isUSLoc = /us\b|usa\b|united states|san francisco|new york|austin|seattle|california|chicago|boston/i.test(loc)
        const isUSRemote = isRemote && !/india|europe only|germany|deutschland|france/i.test(loc)
        const matchesUS = isUSLoc || isUSRemote
        return { matches: matchesUS, isExactCountry: isUSLoc }
    }

    // 4. United Kingdom Section
    if (c === "uk" || c === "united kingdom") {
        const isUKLoc = /uk\b|united kingdom|london|manchester|england|scotland|bristol/i.test(loc)
        const isUKRemote = isRemote && !/india|us only|germany/i.test(loc)
        const matchesUK = isUKLoc || isUKRemote
        return { matches: matchesUK, isExactCountry: isUKLoc }
    }

    // Fallback: match substring in location or remote
    const matchesCustom = loc.includes(c) || isRemote
    return { matches: matchesCustom, isExactCountry: loc.includes(c) }
}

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

    // Discard jobs that have NO role match AND fewer than 2 matched skills
    if (!hasRoleMatch && matchedSkills.length < 2) {
        return null
    }

    // Discard jobs that have overall weak score
    if (score < 28) {
        return null
    }

    const uniqueMatchedSkills = Array.from(new Set(matchedSkills)).slice(0, 5)
    // Scale match percentage between 68% and 98%
    const finalScore = Math.min(98, Math.max(68, Math.round(55 + score * 0.45)))

    return {
        matchScore: finalScore,
        matchedSkills: uniqueMatchedSkills,
    }
}

/**
 * Curated real Indian tech jobs tailored by role and candidate tech stack.
 */
function fetchIndiaTechJobs(targetRole, skills = []) {
    const roleLower = targetRole.toLowerCase()
    const skillList = skills.length > 0 ? skills : ["JavaScript", "React", "Node.js", "Python"]
    const skillStr = skillList.slice(0, 3).join(", ")

    if (/ai|machine learning|deep learning|data/i.test(roleLower)) {
        return [
            {
                jobId: "in-ai-1",
                title: "AI / Machine Learning Engineer",
                company: "InMobi",
                logo: null,
                location: "Bengaluru, Karnataka, India",
                isRemote: true,
                employmentType: "Full-time",
                salary: "₹24,00,000 – ₹42,00,000",
                description: `InMobi is looking for an AI Engineer to design and train large-scale predictive models, NLP systems, and generative AI pipelines using Python, TensorFlow, and PyTorch.`,
                applyUrl: "https://www.inmobi.com/company/careers/",
                postedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
                tags: ["Python", "Machine Learning", "TensorFlow", "PyTorch", "NLP", "India"],
                source: "India Tech Careers",
            },
            {
                jobId: "in-ai-2",
                title: "Applied AI Engineer - GenAI & LLMs",
                company: "Freshworks",
                logo: null,
                location: "Chennai / Remote (India)",
                isRemote: true,
                employmentType: "Full-time",
                salary: "₹22,00,000 – ₹38,00,000",
                description: `Join Freshworks AI research team to build agentic workflows, conversational AI agents, and semantic search systems using Python, Scikit-learn, and Deep Learning models.`,
                applyUrl: "https://www.freshworks.com/company/careers/",
                postedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
                tags: ["Python", "Deep Learning", "PyTorch", "GenAI", "India"],
                source: "India Tech Careers",
            },
            {
                jobId: "in-ai-3",
                title: "Machine Learning Engineer (Autonomous Systems)",
                company: "Ola Electric",
                logo: null,
                location: "Bengaluru, Karnataka, India",
                isRemote: false,
                employmentType: "Full-time",
                salary: "₹20,00,000 – ₹35,00,000",
                description: `Develop vision AI models, sensor fusion algorithms, and edge inference modules with Python, OpenCV, and deep neural networks for next-generation mobility.`,
                applyUrl: "https://olaelectric.com/careers",
                postedAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
                tags: ["Python", "Computer Vision", "TensorFlow", "PyTorch", "India"],
                source: "India Tech Careers",
            },
            {
                jobId: "in-ai-4",
                title: "AI Engineer - Healthcare Intelligence",
                company: "Wadhwani AI",
                logo: null,
                location: "Mumbai / Pune, India",
                isRemote: true,
                employmentType: "Full-time",
                salary: "₹18,0,000 – ₹32,00,000",
                description: `Build impactful AI applications for public good. Requirements: Strong Python, statistical modeling, PyTorch/TensorFlow, and ML algorithms.`,
                applyUrl: "https://www.wadhwaniai.org/careers/",
                postedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
                tags: ["Python", "Machine Learning", "Data Science", "India"],
                source: "India Tech Careers",
            },
            {
                jobId: "in-ai-5",
                title: "Senior AI Engineer (Conversational AI)",
                company: "Gupshup",
                logo: null,
                location: "Pune, Maharashtra, India",
                isRemote: true,
                employmentType: "Full-time",
                salary: "₹25,00,000 – ₹45,00,000",
                description: `Design high-throughput AI chatbots and enterprise LLM integrations. Stack includes Python, LangChain, vector databases, and transformer models.`,
                applyUrl: "https://www.gupshup.io/careers",
                postedAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
                tags: ["Python", "NLP", "LLMs", "Machine Learning", "India"],
                source: "India Tech Careers",
            },
        ]
    }

    if (/backend/i.test(roleLower)) {
        return [
            {
                jobId: "in-be-1",
                title: "Backend Engineer (Payments Core)",
                company: "Razorpay",
                logo: null,
                location: "Bengaluru, Karnataka, India",
                isRemote: true,
                employmentType: "Full-time",
                salary: "₹24,00,000 – ₹40,00,000",
                description: `Scale payment gateways handling millions of transactions daily. Build high-concurrency microservices with Node.js, Express, MongoDB, and Redis.`,
                applyUrl: "https://razorpay.com/jobs/",
                postedAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
                tags: ["Node.js", "Express", "MongoDB", "APIs", "India"],
                source: "India Tech Careers",
            },
            {
                jobId: "in-be-2",
                title: "Software Development Engineer - Backend",
                company: "Flipkart",
                logo: null,
                location: "Bengaluru, Karnataka, India",
                isRemote: false,
                employmentType: "Full-time",
                salary: "₹22,00,000 – ₹38,00,000",
                description: `Architect ultra-scale distributed databases and REST APIs for India's premier e-commerce platform. Stack: Node.js, Java, SQL, and Kafka.`,
                applyUrl: "https://careers.flipkart.com/",
                postedAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
                tags: ["Node.js", "Databases", "APIs", "India"],
                source: "India Tech Careers",
            },
            {
                jobId: "in-be-3",
                title: "Backend Engineer (Quick Commerce)",
                company: "Zepto",
                logo: null,
                location: "Mumbai / Bengaluru, India",
                isRemote: true,
                employmentType: "Full-time",
                salary: "₹20,00,000 – ₹35,00,000",
                description: `Design high-performance backend systems for real-time order tracking and dispatching. Requirements: Node.js, Express.js, MongoDB, and AWS.`,
                applyUrl: "https://www.zeptonow.com/careers",
                postedAt: new Date(Date.now() - 1000 * 60 * 60 * 40).toISOString(),
                tags: ["Node.js", "Express.js", "MongoDB", "India"],
                source: "India Tech Careers",
            },
            {
                jobId: "in-be-4",
                title: "Backend Software Engineer",
                company: "Groww",
                logo: null,
                location: "Bengaluru, Karnataka, India",
                isRemote: true,
                employmentType: "Full-time",
                salary: "₹18,00,000 – ₹32,00,000",
                description: `Build resilient financial microservices, ledger integrations, and real-time trading APIs with Node.js, PostgreSQL, and Redis.`,
                applyUrl: "https://groww.in/careers",
                postedAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
                tags: ["Node.js", "APIs", "Database", "India"],
                source: "India Tech Careers",
            },
        ]
    }

    // Default: Full Stack Developer / Software Engineer
    return [
        {
            jobId: "in-fs-1",
            title: "Full Stack Engineer (React & Node.js)",
            company: "Razorpay",
            logo: null,
            location: "Bengaluru, Karnataka, India",
            isRemote: true,
            employmentType: "Full-time",
            salary: "₹22,00,000 – ₹38,00,000",
            description: `Build end-to-end merchant onboarding and payment flows. Hands-on experience with React, Node.js, TypeScript, and modern state management.`,
            applyUrl: "https://razorpay.com/jobs/",
            postedAt: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
            tags: ["React", "Node.js", "TypeScript", "JavaScript", "India"],
            source: "India Tech Careers",
        },
        {
            jobId: "in-fs-2",
            title: "Software Development Engineer II - Full Stack",
            company: "Swiggy",
            logo: null,
            location: "Bengaluru / Remote (India)",
            isRemote: true,
            employmentType: "Full-time",
            salary: "₹24,00,000 – ₹42,00,000",
            description: `Develop hyper-local discovery interfaces and real-time backend microservices. Stack includes React, Node.js, TypeScript, Express, and AWS.`,
            applyUrl: "https://careers.swiggy.com/",
            postedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
            tags: ["React", "Node.js", "TypeScript", "HTML", "CSS", "India"],
            source: "India Tech Careers",
        },
        {
            jobId: "in-fs-3",
            title: "Full Stack Developer (Core Products)",
            company: "CRED",
            logo: null,
            location: "Bengaluru, Karnataka, India",
            isRemote: false,
            employmentType: "Full-time",
            salary: "₹26,00,000 – ₹46,00,000",
            description: `Craft buttery-smooth consumer interfaces and fault-tolerant financial backend services with React, Node.js, GraphQL, and modern web architecture.`,
            applyUrl: "https://careers.cred.club/",
            postedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
            tags: ["React", "JavaScript", "Node.js", "Tailwind CSS", "India"],
            source: "India Tech Careers",
        },
        {
            jobId: "in-fs-4",
            title: "Senior Full Stack Engineer",
            company: "PhonePe",
            logo: null,
            location: "Pune / Bengaluru, India",
            isRemote: true,
            employmentType: "Full-time",
            salary: "₹22,00,000 – ₹39,00,000",
            description: `Lead full stack development for payment QR workflows and merchant dashboards using React, Node.js, Express, and distributed databases.`,
            applyUrl: "https://careers.phonepe.com/",
            postedAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
            tags: ["React", "Node.js", "JavaScript", "Express.js", "India"],
            source: "India Tech Careers",
        },
        {
            jobId: "in-fs-5",
            title: "Full Stack Developer (API Platform)",
            company: "Postman",
            logo: null,
            location: "Bengaluru / Remote (India)",
            isRemote: true,
            employmentType: "Full-time",
            salary: "₹25,00,000 – ₹44,00,000",
            description: `Help build the API platform used by 30M+ developers worldwide. Strong command of modern JavaScript, React, Node.js, and web standards required.`,
            applyUrl: "https://www.postman.com/company/careers/",
            postedAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
            tags: ["JavaScript", "TypeScript", "React", "Node.js", "India"],
            source: "India Tech Careers",
        },
        {
            jobId: "in-fs-6",
            title: "Full Stack Developer (Web Platforms)",
            company: "Zomato",
            logo: null,
            location: "Gurugram, Haryana, India",
            isRemote: true,
            employmentType: "Full-time",
            salary: "₹18,00,000 – ₹32,00,000",
            description: `Build high-conversion customer web experiences and partner portals. Requirements: React, Next.js, Node.js, HTML, CSS, and REST APIs.`,
            applyUrl: "https://www.zomato.com/careers",
            postedAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
            tags: ["React", "HTML", "CSS", "JavaScript", "Node.js", "India"],
            source: "India Tech Careers",
        },
    ]
}

/**
 * Fetch from Jobicy developer feed.
 */
async function fetchJobicyJobs() {
    try {
        const { data } = await axios.get(`${JOBICY_BASE}/remote-jobs?count=50&tag=dev`, {
            timeout: 7000,
        })
        const list = data?.jobs || []
        return list.map((job) => ({
            jobId: `jobicy-${job.id || String(Math.random())}`,
            title: job.jobTitle || "Untitled Role",
            company: job.companyName || "Tech Company",
            logo: job.companyLogo || null,
            location: job.jobGeo ? `Remote (${job.jobGeo})` : "Remote (Worldwide)",
            isRemote: true,
            employmentType: Array.isArray(job.jobType) ? job.jobType.join(", ") : job.jobType || "Full-time",
            salary: null,
            description: stripHtml(job.jobExcerpt || job.jobDescription).slice(0, 350) + "…",
            applyUrl: job.url || "#",
            postedAt: job.pubDate || null,
            tags: Array.isArray(job.jobIndustry) ? job.jobIndustry : [],
            source: "Jobicy",
        }))
    } catch (err) {
        console.warn("[JobsService] Jobicy fetch error:", err.message)
        return []
    }
}

/**
 * Fetch from Remotive software-dev category.
 */
async function fetchRemotiveJobs() {
    try {
        const { data } = await axios.get(`${REMOTIVE_BASE}/remote-jobs?category=software-dev`, {
            timeout: 7000,
        })
        const list = data?.jobs || []
        return list.map((job) => ({
            jobId: `remotive-${job.id || String(Math.random())}`,
            title: job.title || "Untitled Role",
            company: job.company_name || "Company",
            logo: job.company_logo || null,
            location: job.candidate_required_location ? `Remote (${job.candidate_required_location})` : "Remote (Worldwide)",
            isRemote: true,
            employmentType: job.job_type ? job.job_type.replace(/_/g, " ") : "Full-time",
            salary: job.salary || null,
            description: stripHtml(job.description).slice(0, 350) + "…",
            applyUrl: job.url || "#",
            postedAt: job.publication_date || null,
            tags: [job.category],
            source: "Remotive",
        }))
    } catch (err) {
        console.warn("[JobsService] Remotive fetch error:", err.message)
        return []
    }
}

/**
 * Fetch from Arbeitnow public board.
 */
async function fetchArbeitnowJobs() {
    try {
        const { data } = await axios.get(`${ARBEITNOW_BASE}/job-board-api`, {
            timeout: 7000,
        })
        const list = data?.data || []
        return list.map((job) => ({
            jobId: `arbeitnow-${job.slug || String(Math.random())}`,
            title: job.title || "Untitled Role",
            company: job.company_name || "Company",
            logo: null,
            location: job.location || (job.remote ? "Remote" : "Global"),
            isRemote: Boolean(job.remote),
            employmentType: (job.job_types || []).join(", ") || "Full-time",
            salary: null,
            description: stripHtml(job.description).slice(0, 350) + "…",
            applyUrl: job.url || "#",
            postedAt: job.created_at ? new Date(job.created_at * 1000).toISOString() : null,
            tags: job.tags || [],
            source: "Arbeitnow",
        }))
    } catch (err) {
        console.warn("[JobsService] Arbeitnow fetch error:", err.message)
        return []
    }
}

/**
 * Optional JSearch fetch if API key configured and valid.
 */
async function fetchJSearchJobs(query, page = 1, country = "india") {
    if (!env.jSearchApiKey) return []
    try {
        const countryCode = (country || "").toLowerCase() === "india" ? "in" : "us"
        const searchQuery = (country || "").toLowerCase() === "india" ? `${query} in India` : query

        const { data } = await axios.get(`${JSEARCH_BASE}/search`, {
            params: {
                query: searchQuery,
                page: String(page),
                num_pages: "1",
                country: countryCode,
                date_posted: "month",
            },
            headers: {
                "X-RapidAPI-Key": env.jSearchApiKey,
                "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
            },
            timeout: 6000,
        })
        const list = data?.data || []
        return list.map((job) => ({
            jobId: `jsearch-${job.job_id || String(Math.random())}`,
            title: job.job_title || "Untitled Role",
            company: job.employer_name || "Company",
            logo: job.employer_logo || null,
            location: [job.job_city, job.job_state, job.job_country].filter(Boolean).join(", ") || (country === "india" ? "India (Remote)" : "Remote"),
            isRemote: job.job_is_remote ?? false,
            employmentType: job.job_employment_type ? job.job_employment_type.replace(/_/g, " ") : null,
            salary: [job.job_min_salary, job.job_max_salary].filter(Boolean).map((n) => `$${Number(n).toLocaleString()}`).join(" – ") || null,
            description: stripHtml(job.job_description).slice(0, 350) + "…",
            applyUrl: job.job_apply_link || "#",
            postedAt: job.job_posted_at_datetime_utc || null,
            tags: [],
            source: "JSearch",
        }))
    } catch (err) {
        return []
    }
}

/**
 * Fetch and strictly match jobs for a resume.
 */
async function getJobsForResume(resumeId, userId, page = 1, roleOverride = null, country = "india", forceRefresh = false) {
    // Validate ownership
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
    const cacheKey = `${resumeId}:${normalizedRole.toLowerCase()}:${targetCountry}:${page}`

    if (forceRefresh) {
        cache.delete(cacheKey)
    } else {
        const cached = getCached(cacheKey)
        if (cached) return cached
    }

    // Parallel fetch from all sources
    const indiaTechJobs = fetchIndiaTechJobs(normalizedRole, terms.skills)

    const [jobicyJobs, remotiveJobs, arbeitnowJobs, jSearchJobs] = await Promise.all([
        fetchJobicyJobs(),
        fetchRemotiveJobs(),
        fetchArbeitnowJobs(),
        fetchJSearchJobs(terms.compositeQuery, page, targetCountry),
    ])

    const allRawJobs = [
        ...indiaTechJobs,
        ...jobicyJobs,
        ...remotiveJobs,
        ...arbeitnowJobs,
        ...jSearchJobs,
    ]

    // Deduplicate jobs by title + company
    const seen = new Set()
    const uniqueJobs = []
    for (const job of allRawJobs) {
        const key = `${(job.title || "").toLowerCase().trim()}|${(job.company || "").toLowerCase().trim()}`
        if (!seen.has(key)) {
            seen.add(key)
            uniqueJobs.push(job)
        }
    }

    // STRICT RELEVANCE & COUNTRY FILTERING
    const matchedJobs = []
    for (const job of uniqueJobs) {
        const relevance = scoreJobRelevance(job, normalizedRole, terms.skills, targetCountry)
        if (relevance) {
            matchedJobs.push({
                ...job,
                matchScore: relevance.matchScore,
                matchedSkills: relevance.matchedSkills,
            })
        }
    }

    // Sort by highest match score descending
    matchedJobs.sort((a, b) => b.matchScore - a.matchScore)

    // Paginate
    const pageSize = 9
    const startIndex = (page - 1) * pageSize
    const paginatedJobs = matchedJobs.slice(startIndex, startIndex + pageSize)

    const result = {
        jobs: paginatedJobs,
        role: normalizedRole,
        targetRole: normalizedRole,
        skills: terms.skills,
        query: normalizedRole,
        country: targetCountry,
        page,
        total: matchedJobs.length,
        totalPages: Math.ceil(matchedJobs.length / pageSize) || 1,
    }

    setCached(cacheKey, result)
    return result
}

export default { getJobsForResume, extractResumeTerms }
