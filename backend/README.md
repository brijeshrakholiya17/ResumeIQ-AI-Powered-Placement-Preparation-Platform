# ResumeIQ Backend API Documentation

ResumeIQ is an AI-powered placement preparation platform built with Node.js, Express.js, MongoDB (Mongoose), and Google Gemini AI.

---

## Base URL & Environment

- **Development Server**: `http://localhost:5001`
- **Authentication**: HTTP-only Cookie (`arr_token`) containing JWT token.

---

## Table of Contents

1. [Health Check](#1-health-check)
2. [Authentication](#2-authentication)
3. [Resumes & Versions](#3-resumes--versions)
4. [AI Resume Analysis](#4-ai-resume-analysis)
5. [Dashboard, Insights & History](#5-dashboard-insights--history)

---

## 1. Health Check

### GET `/api/health`
Check if server & database connection are running.

- **Auth Required**: No
- **Response** `200 OK`:
  ```json
  {
    "status": "ok",
    "timestamp": "2026-07-24T20:00:00.000Z"
  }
  ```

---

## 2. Authentication

### POST `/api/auth/register`
Register a new user account and receive an HTTP-only JWT auth cookie.

- **Auth Required**: No
- **Body** (`application/json`):
  ```json
  {
    "name": "Ravi Patel",
    "email": "ravi@example.com",
    "password": "Password123!"
  }
  ```
- **Response** `201 Created`:
  ```json
  {
    "message": "User registered successfully",
    "user": {
      "_id": "6a6312661cf58cd182827164",
      "name": "Ravi Patel",
      "email": "ravi@example.com",
      "createdAt": "2026-07-24T20:00:00.000Z"
    }
  }
  ```
- **Cookies Set**: `arr_token` (HTTP-only)

---

### POST `/api/auth/login`
Authenticate user with email and password.

- **Auth Required**: No
- **Body** (`application/json`):
  ```json
  {
    "email": "ravi@example.com",
    "password": "Password123!"
  }
  ```
- **Response** `200 OK`:
  ```json
  {
    "message": "Logged in successfully",
    "user": {
      "_id": "6a6312661cf58cd182827164",
      "name": "Ravi Patel",
      "email": "ravi@example.com"
    }
  }
  ```
- **Cookies Set**: `arr_token` (HTTP-only)

---

### POST `/api/auth/logout`
Clear authentication cookie.

- **Auth Required**: No
- **Response** `200 OK`:
  ```json
  {
    "message": "Logged out successfully"
  }
  ```

---

### GET `/api/auth/me`
Get profile of currently logged-in user.

- **Auth Required**: Yes (`arr_token` cookie)
- **Response** `200 OK`:
  ```json
  {
    "user": {
      "_id": "6a6312661cf58cd182827164",
      "name": "Ravi Patel",
      "email": "ravi@example.com",
      "createdAt": "2026-07-24T20:00:00.000Z"
    }
  }
  ```

---

## 3. Resumes & Versions

### POST `/api/resumes/upload`
Upload a PDF resume file. Text is extracted with `pdf-parse`, parsed into structured JSON with Gemini AI, and stored as Resume + initial version (`V1`).

- **Auth Required**: Yes
- **Content-Type**: `multipart/form-data`
- **Body**:
  - `resume` (File, PDF only, Max 5MB)
- **Response** `201 Created`:
  ```json
  {
    "message": "Resume uploaded and parsed successfully",
    "resume": {
      "_id": "6a6312661cf58cd182827165",
      "userId": "6a6312661cf58cd182827164",
      "title": "Ravi Patel Resume",
      "currentVersionId": "6a6312661cf58cd182827166",
      "latestVersionNumber": 1,
      "createdAt": "2026-07-24T20:00:00.000Z"
    },
    "version": {
      "_id": "6a6312661cf58cd182827166",
      "resumeId": "6a6312661cf58cd182827165",
      "versionNumber": 1,
      "label": "Initial upload",
      "sourceType": "upload",
      "parsedSections": {
        "basics": { "name": "Ravi Patel", "email": "ravi@example.com", "phone": "...", "links": [] },
        "experience": [{ "company": "Tech Corp", "role": "Software Engineer", "bullets": ["..."] }],
        "education": [{ "school": "LDRP-ITR", "degree": "B.Tech" }],
        "skills": ["Node.js", "React", "MongoDB"],
        "projects": [],
        "certifications": []
      }
    }
  }
  ```

---

### GET `/api/resumes`
List all resumes for the authenticated user (lightweight metadata).

- **Auth Required**: Yes
- **Response** `200 OK`:
  ```json
  {
    "count": 1,
    "resumes": [
      {
        "_id": "6a6312661cf58cd182827165",
        "userId": "6a6312661cf58cd182827164",
        "title": "Ravi Patel Resume",
        "currentVersionId": "6a6312661cf58cd182827166",
        "latestVersionNumber": 1,
        "createdAt": "2026-07-24T20:00:00.000Z"
      }
    ]
  }
  ```

---

### GET `/api/resumes/:id`
Get full resume details including populated `currentVersionId`.

- **Auth Required**: Yes
- **URL Parameter**: `id` (Resume ID)
- **Response** `200 OK`:
  ```json
  {
    "resume": {
      "_id": "6a6312661cf58cd182827165",
      "title": "Ravi Patel Resume",
      "currentVersionId": {
        "_id": "6a6312661cf58cd182827166",
        "versionNumber": 1,
        "label": "Initial upload",
        "parsedSections": { ... }
      }
    }
  }
  ```

---

### DELETE `/api/resumes/:id`
Delete a resume and all its versions.

- **Auth Required**: Yes
- **URL Parameter**: `id` (Resume ID)
- **Response** `200 OK`:
  ```json
  {
    "message": "Resume deleted successfully"
  }
  ```

---

### POST `/api/resumes/:resumeId/apply-rewrites`
Apply AI bullet rewrites from an Analysis to create a new version (`V2`, `V3`, etc.).

- **Auth Required**: Yes
- **URL Parameter**: `resumeId`
- **Body** (`application/json`):
  ```json
  {
    "analysisId": "6a6364b8436b9a6b5b0a2d46",
    "versionId": "6a6312661cf58cd182827166", 
    "rewriteIds": ["6a6364b8436b9a6b5b0a2d49"]
  }
  ```
  *(Note: `versionId` is optional and defaults to current version. `rewriteIds` is optional; if omitted or empty `[]`, all AI bullet rewrites are applied)*
- **Response** `201 Created`:
  ```json
  {
    "message": "Rewrites applied successfully",
    "version": {
      "_id": "6a6375001cf58cd182827199",
      "resumeId": "6a6312661cf58cd182827165",
      "versionNumber": 2,
      "label": "V2",
      "sourceType": "rewrite",
      "parentVersionId": "6a6312661cf58cd182827166",
      "parsedSections": { ... }
    }
  }
  ```

---

### GET `/api/resumes/:resumeId/diff?from=<v1Id>&to=<v2Id>`
Compare two versions of a resume with word-level diffing.

- **Auth Required**: Yes
- **URL Parameter**: `resumeId`
- **Query Parameters**:
  - `from`: Version ID (e.g. V1)
  - `to`: Version ID (e.g. V2)
- **Response** `200 OK`:
  ```json
  {
    "from": {
      "id": "6a6312661cf58cd182827166",
      "label": "Initial upload",
      "versionNumber": 1
    },
    "to": {
      "id": "6a6375001cf58cd182827199",
      "label": "V2",
      "versionNumber": 2
    },
    "parts": [
      { "value": "Ravi Patel\nSKILLS\nNode.js, React\n\nEXPERIENCE\nTech Corp | Software Engineer\n• Built ", "added": false, "removed": false },
      { "value": "an async ingestion pipeline using RabbitMQ", "added": true, "removed": false },
      { "value": "a backend system", "added": false, "removed": true }
    ]
  }
  ```

---

### GET `/api/resumes/:resumeId/versions`
Get version history list for a resume.

- **Auth Required**: Yes
- **URL Parameter**: `resumeId`
- **Response** `200 OK`:
  ```json
  {
    "count": 2,
    "versions": [
      {
        "_id": "6a6375001cf58cd182827199",
        "resumeId": "6a6312661cf58cd182827165",
        "versionNumber": 2,
        "label": "V2",
        "sourceType": "rewrite",
        "createdAt": "2026-07-24T20:10:00.000Z"
      },
      {
        "_id": "6a6312661cf58cd182827166",
        "resumeId": "6a6312661cf58cd182827165",
        "versionNumber": 1,
        "label": "Initial upload",
        "sourceType": "upload",
        "createdAt": "2026-07-24T20:00:00.000Z"
      }
    ]
  }
  ```

---

### GET `/api/resumes/versions/:id`
Get single version with full details.

- **Auth Required**: Yes
- **URL Parameter**: `id` (Version ID)
- **Response** `200 OK`:
  ```json
  {
    "version": {
      "_id": "6a6312661cf58cd182827166",
      "resumeId": "6a6312661cf58cd182827165",
      "versionNumber": 1,
      "label": "Initial upload",
      "rawText": "...",
      "parsedSections": { ... },
      "latestAnalysisId": "6a6364b8436b9a6b5b0a2d46"
    }
  }
  ```

---

## 4. AI Resume Analysis

### POST `/api/analysis/:versionId`
Trigger Google Gemini AI analysis on a specific resume version. Generates ATS score, category breakdown, actionable issues, strengths, bullet rewrites, and keyword gaps.

- **Auth Required**: Yes
- **URL Parameter**: `versionId`
- **Response** `201 Created`:
  ```json
  {
    "message": "Resume analyzed successfully",
    "analysis": {
      "_id": "6a6364b8436b9a6b5b0a2d46",
      "userId": "6a6312661cf58cd182827164",
      "resumeId": "6a6312661cf58cd182827165",
      "versionId": "6a6312661cf58cd182827166",
      "atsScore": 82,
      "scoreBreakdown": {
        "keywords": 21,
        "formatting": 22,
        "impact": 18,
        "clarity": 21
      },
      "issues": [
        {
          "title": "Missing Quantified Impact",
          "severity": "high",
          "explanation": "Bullet points in experience lack measurable metrics like %, $, or numbers.",
          "fix": "Add specific results (e.g. 'reduced latency by 35%')."
        }
      ],
      "strengths": [
        {
          "title": "Strong Technical Stack",
          "evidence": "Good coverage of modern backend tools like Node.js, RabbitMQ, and MongoDB."
        }
      ],
      "bulletRewrites": [
        {
          "_id": "6a6364b8436b9a6b5b0a2d49",
          "section": "experience",
          "original": "Built a backend system with RabbitMQ",
          "rewritten": "Architected an async queue-based ingestion pipeline using RabbitMQ, improving request latency by 40%",
          "rationale": "Uses strong action verb and quantifies impact."
        }
      ],
      "keywordsPresent": ["Node.js", "Express", "MongoDB", "RabbitMQ"],
      "keywordsMissing": ["Docker", "Redis", "CI/CD"],
      "summary": "Solid technical resume with strong project experience. Adding quantified results to work history will increase ATS score.",
      "model": "gemini-3.6-flash",
      "promptTokens": 1250,
      "responseTokens": 480
    }
  }
  ```

---

### GET `/api/analysis/:id`
Get full AI analysis details by Analysis ID.

- **Auth Required**: Yes
- **URL Parameter**: `id` (Analysis ID)
- **Response** `200 OK`:
  ```json
  {
    "analysis": { ... }
  }
  ```

---

### GET `/api/analysis/version/:versionId`
Get latest analysis for a specific version.

- **Auth Required**: Yes
- **URL Parameter**: `versionId`
- **Response** `200 OK`:
  ```json
  {
    "analysis": { ... }
  }
  ```

---

### GET `/api/analysis/resume/:resumeId`
List analysis history for a resume (lightweight summary).

- **Auth Required**: Yes
- **URL Parameter**: `resumeId`
- **Response** `200 OK`:
  ```json
  {
    "count": 1,
    "analyses": [
      {
        "_id": "6a6364b8436b9a6b5b0a2d46",
        "resumeId": "6a6312661cf58cd182827165",
        "versionId": "6a6312661cf58cd182827166",
        "atsScore": 82,
        "model": "gemini-3.6-flash",
        "createdAt": "2026-07-24T20:05:00.000Z"
      }
    ]
  }
  ```

---

## 5. Dashboard, Insights & History

### GET `/api/dashboard` (or `/api/dashboard/stats`)
Get aggregated metrics, ATS trends over time, recent resumes, and recent analyses.

- **Auth Required**: Yes
- **Response** `200 OK`:
  ```json
  {
    "stats": {
      "resumeCount": 1,
      "versionCount": 2,
      "latestAtsScore": 82,
      "averageAtsScore": 82,
      "tailoredCount": 0,
      "interviewsCompleted": 0,
      "quizzesCompleted": 0,
      "averageInterviewScore": 0,
      "averageQuizScore": 0
    },
    "recentResumes": [ ... ],
    "recentAnalyses": [ ... ],
    "atsTrend": [
      {
        "analysisId": "6a6364b8436b9a6b5b0a2d46",
        "score": 82,
        "date": "2026-07-24T20:05:00.000Z",
        "model": "gemini-3.6-flash",
        "breakdown": { "keywords": 21, "formatting": 22, "impact": 18, "clarity": 21 }
      }
    ]
  }
  ```

---

### GET `/api/insights` (or `/api/dashboard/insights`)
Aggregated candidate insights across all resume versions & analyses.

- **Auth Required**: Yes
- **Response** `200 OK`:
  ```json
  {
    "hasData": true,
    "totalAnalyses": 1,
    "scoreBreakdownAverage": {
      "keywords": 21,
      "formatting": 22,
      "impact": 18,
      "clarity": 21
    },
    "topIssues": [
      {
        "title": "Missing Quantified Impact",
        "severity": "high",
        "explanation": "...",
        "fix": "...",
        "occurrences": 1
      }
    ],
    "topStrengths": [
      {
        "title": "Strong Technical Stack",
        "evidence": "...",
        "occurrences": 1
      }
    ],
    "keywordsMissingSummary": [
      { "keyword": "docker", "count": 1 },
      { "keyword": "redis", "count": 1 }
    ],
    "detectedSkills": ["Node.js", "React", "MongoDB", "RabbitMQ"]
  }
  ```

---

### GET `/api/history` (or `/api/dashboard/history`)
Unified activity timeline across candidate actions (creation, versioning, rewrites, AI analyses).

- **Auth Required**: Yes
- **Response** `200 OK`:
  ```json
  {
    "count": 4,
    "timeline": [
      {
        "type": "VERSION_REWRITTEN",
        "title": "Version V2 Rewritten",
        "resumeId": "6a6312661cf58cd182827165",
        "versionId": "6a6375001cf58cd182827199",
        "versionNumber": 2,
        "createdAt": "2026-07-24T20:10:00.000Z"
      },
      {
        "type": "ANALYSIS_COMPLETED",
        "title": "AI Analysis Completed (ATS Score: 82)",
        "resumeId": "6a6312661cf58cd182827165",
        "versionId": "6a6312661cf58cd182827166",
        "analysisId": "6a6364b8436b9a6b5b0a2d46",
        "atsScore": 82,
        "createdAt": "2026-07-24T20:05:00.000Z"
      },
      {
        "type": "VERSION_CREATED",
        "title": "Version Initial upload Uploaded",
        "resumeId": "6a6312661cf58cd182827165",
        "versionId": "6a6312661cf58cd182827166",
        "versionNumber": 1,
        "createdAt": "2026-07-24T20:00:00.000Z"
      },
      {
        "type": "RESUME_CREATED",
        "title": "Resume Created: Ravi Patel Resume",
        "resumeId": "6a6312661cf58cd182827165",
        "createdAt": "2026-07-24T20:00:00.000Z"
      }
    ]
  }
  ```
