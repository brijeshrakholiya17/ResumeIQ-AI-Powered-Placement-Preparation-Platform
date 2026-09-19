# ResumeIQ - AI Powered Placement Preparation Platform

> **Project Context Document for AI Development Assistant**

This document provides the complete context of the ResumeIQ project. Read this file before generating code, suggesting architecture, or implementing new features.

---

# Project Overview

ResumeIQ is a full-stack AI-powered placement preparation platform built using the MERN stack.

The goal is to help students prepare for internships and campus placements by providing:

- AI Resume Analysis
- ATS Resume Scoring
- Resume Tailoring based on Job Descriptions
- AI Mock Interviews
- Technical Practice Quizzes
- Progress Tracking & Analytics

This project is **not a resume builder**.

It is an **AI-powered placement preparation platform**.

---

# Project Goals

The platform should help users:

- Improve resume quality
- Increase ATS compatibility
- Tailor resumes for specific jobs
- Practice interviews
- Improve technical knowledge
- Track placement preparation progress

---

# Current Project Status

## Frontend

The frontend is **NOT being built from scratch**.

Current frontend base:

**AI Resume Checker UI Boilerplate**

This boilerplate already contains:

- Authentication UI
- Dashboard UI
- Resume Upload Pages
- Resume Analysis Pages
- Resume Version History UI
- Resume Comparison UI
- Charts
- Insights
- Profile
- Settings
- Responsive Design
- Dark Mode

The UI may be modified whenever necessary.

Do NOT assume the UI is final.

---

## Backend

Backend will be developed completely from scratch.

Technology:

- Node.js
- Express.js
- MongoDB
- Mongoose

Architecture:

- MVC
- Controllers
- Services
- Models
- Routes
- Middleware
- Utils

The backend should be clean, scalable, and modular.

---

# Authentication

Use:

- JWT
- HTTP-only Cookies
- bcrypt

Features:

- Register
- Login
- Logout
- Protected Routes
- User Profile

---

# AI Provider

Use:

Google Gemini API

Do NOT use:

- OpenAI
- Claude
- Groq
- Ollama

Every AI feature should use Gemini.

---

# File Upload

Users upload PDF resumes.

Use:

- Multer
- pdf-parse

The extracted text should be stored and reused whenever possible.

Avoid parsing the same PDF multiple times.

---

# Core Features

## 1. Resume Analyzer

Features:

- Upload Resume
- Extract Text
- ATS Score
- Resume Analysis
- AI Suggestions
- Strengths
- Weaknesses
- Resume Issues
- Resume Bullet Rewrite
- Keyword Analysis
- Resume Version History
- Resume Comparison

---

## 2. Resume Tailoring

This is a custom feature that does NOT exist in the frontend boilerplate.

Workflow:

Resume

-

Job Description

↓

Gemini

↓

Tailored Resume

Features:

- Paste Job Description
- Compare Resume vs JD
- Keyword Match
- Missing Keywords
- Tailored Summary
- Tailored Skills
- Tailored Experience
- Tailored Projects
- Save Tailored Resume
- Resume Tailoring History

---

## 3. AI Mock Interview

Two modes:

### Resume Based

Generate interview questions using:

- Skills
- Projects
- Experience

---

### Role Based

Generate questions using selected role.

Examples:

- Frontend
- Backend
- MERN
- Full Stack
- Data Analyst

---

Evaluation should include:

- Score
- Feedback
- Improvements
- Correct Answers

Store interview history.

---

## 4. Practice Quiz

Categories:

- JavaScript
- React
- Node.js
- Express
- MongoDB
- SQL
- DBMS
- Operating Systems
- Computer Networks
- OOP

Difficulty:

- Easy
- Medium
- Hard

Features:

- AI Generated Questions
- Timer
- Score
- Explanations
- Weak Areas
- Quiz History

---

## 5. Dashboard

Dashboard should display:

- ATS Score
- Resume Count
- Resume Versions
- Tailored Resumes
- Interviews Completed
- Quizzes Completed
- Average Interview Score
- Average Quiz Score

Charts:

- ATS Trend
- Interview Trend
- Quiz Trend

---

# Database Collections

Collections should be designed cleanly.

Expected collections:

- Users
- Resumes
- ResumeVersions
- ResumeTailorings
- MockInterviews
- PracticeQuizzes

Normalize data whenever appropriate.

Avoid duplicate information.

---

# AI Guidelines

Whenever generating prompts:

Keep prompts modular.

Separate prompts into their own files.

Example:

```
prompts/

resumeAnalysis.prompt.js

resumeTailoring.prompt.js

mockInterview.prompt.js

quizGeneration.prompt.js
```

Never hardcode prompts inside controllers.

---

# Backend Architecture

Preferred structure:

```
src/

controllers/

services/

models/

routes/

middlewares/

validators/

prompts/

config/

utils/

constants/

helpers/

lib/

app.js

server.js
```

Business logic belongs inside services.

Controllers should remain lightweight.

---

# API Design

REST APIs only.

Follow consistent naming.

Example:

GET

POST

PUT

PATCH

DELETE

Return consistent JSON responses.

Use proper HTTP status codes.

---

# Validation

Use:

- express-validator
  or
- Zod

Never trust client input.

Validate every request.

---

# Error Handling

Implement:

- Global Error Handler
- Async Error Wrapper
- Custom Error Classes

Avoid repetitive try/catch blocks.

---

# Coding Standards

Write production-style code.

Requirements:

- Modular
- Reusable
- Clean
- Well documented
- Easy to maintain

Avoid unnecessary code duplication.

Use async/await.

Use environment variables.

---

# Things To Avoid

Do NOT:

- Mix business logic inside controllers.
- Write very long functions.
- Duplicate AI prompts.
- Duplicate MongoDB queries.
- Hardcode secrets.
- Use callback-based code.
- Over-engineer simple features.

---

# Current Development Priority

Implement features in this order:

1. Backend Setup
2. Authentication
3. Resume Upload
4. Resume Parsing
5. Resume Analysis
6. Dashboard APIs
7. Resume Version History
8. Resume Tailoring
9. Mock Interview
10. Practice Quiz
11. Insights
12. History

---

# How to Assist

When helping with this project:

- Follow the existing folder structure.
- Prefer scalable solutions.
- Reuse existing services whenever possible.
- Keep APIs RESTful.
- Suggest improvements when appropriate.
- Explain architectural decisions when introducing new patterns.
- Do not rewrite existing modules unless requested.
- Maintain consistency with the current codebase.

---

# Vision

ResumeIQ is intended to become a complete AI-powered placement preparation platform rather than just a resume analyzer. Every feature should contribute toward helping students improve their resumes, prepare for interviews, strengthen their technical knowledge, and track their progress throughout the placement journey.
