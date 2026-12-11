# ResumeIQ — AI-Powered Placement Preparation Platform

**ResumeIQ** is a full-stack MERN application built to help students and job seekers prepare for internships and campus placements. It combines AI-driven resume analysis, ATS compatibility scoring, job-description tailoring, role-matched job discovery, and adaptive technical quizzes in one unified workspace.

---

## Key Features

- **AI Resume Analysis & ATS Scoring**: Upload PDF resumes (`multer` + `pdf-parse`) for automated parsing, role detection, ATS score breakdowns, and actionable improvement suggestions.
- **JD-Based Resume Tailoring**: Compare your resume against a target job description, generate tailored bullet points and summaries, inspect diffs, and track tailored versions.
- **Role-Matched Job Recommendations**: Discover relevant job openings powered by the JSearch API with role detection, filtering, and detailed job drawers.
- **Role-Based Technical Quizzes**: Practice technical MCQs generated dynamically based on your detected or selected target role, with instant scoring and explanations.
- **Resume Version History & PDF Export**: Manage multiple resume versions and export polished resumes using customizable templates via `@react-pdf/renderer`.
- **Analytics & Insights Dashboard**: Track ATS score progression, skill gaps, and preparation metrics through interactive `recharts` visualizations.
- **Secure Authentication**: JWT-based authentication stored in HTTP-only cookies with `bcrypt` password hashing, Zod request validation, and API rate limiting.

---

## Tech Stack

### Frontend
- **Framework**: React 19, Vite 8
- **Styling & Animation**: Tailwind CSS v4, Framer Motion, Lucide Icons
- **State & Routing**: TanStack React Query v5, React Router v7
- **Data Visualization & PDF**: Recharts, `@react-pdf/renderer`, React Dropzone, Axios

### Backend
- **Runtime & Framework**: Node.js, Express 5
- **Database**: MongoDB with Mongoose 9
- **AI & External APIs**: OpenAI SDK (OpenAI-compatible LLM endpoints), Google GenAI SDK, JSearch API
- **Security & Utilities**: JWT (`jsonwebtoken`), `bcrypt`, `cookie-parser`, `express-rate-limit`, `zod`, `multer`, `pdf-parse`, `diff`

---

## Project Structure

```text
ResumeIQ/
├── backend/
│   ├── scr/
│   │   ├── config/         # Environment & MongoDB connection
│   │   ├── controllers/    # Route handlers (auth, resume, analysis, tailoring, jobs, quiz, dashboard)
│   │   ├── middleware/     # Auth, error handling, rate limiting, file upload
│   │   ├── models/         # Mongoose schemas
│   │   ├── prompts/        # Structured AI prompt templates
│   │   ├── routes/         # Express API route definitions
│   │   ├── services/       # Business logic & AI integrations
│   │   ├── utils/          # Helper utilities
│   │   ├── validators/     # Zod validation schemas
│   │   └── server.js       # Express app entry point
│   ├── .env.example        # Environment variable template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/            # Axios API client & endpoint modules
│   │   ├── components/     # Reusable UI, export templates, jobs, quiz, tailoring components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Application pages (Dashboard, Resumes, Tailoring, Jobs, Quiz, Export, etc.)
│   │   ├── utils/          # Frontend helpers
│   │   └── routes.jsx      # Client-side routing
│   └── package.json
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local instance or MongoDB Atlas)
- **LLM API Key** (NVIDIA NIM / OpenAI-compatible key)
- **JSearch API Key** (optional, for live job recommendations)

### 1. Clone the Repository
```bash
git clone https://github.com/brijeshrakholiya17/ResumeIQ-AI-Powered-Placement-Preparation-Platform.git
cd ResumeIQ-AI-Powered-Placement-Preparation-Platform
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in `backend/` by copying the example template:
```bash
cp .env.example .env
```
Update `backend/.env` with your actual credentials (`MONGO_URL`, `JWT_SECRET`, `LLM_API_KEY`, `JSEARCH_API_KEY`).

Start the backend development server:
```bash
npm run dev
```
The API server will run on `http://localhost:5000`.

### 3. Frontend Setup
Open a new terminal in the project root:
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on `http://localhost:5173`.

---

## API Overview

| Prefix | Description |
| :--- | :--- |
| `/api/health` | Service health check |
| `/api/auth` | User registration, login, logout, and session profile |
| `/api/resumes` | Resume upload, listing, details, and version management |
| `/api/analysis` | AI resume parsing and ATS scoring |
| `/api/tailoring` | Job-description-based resume tailoring |
| `/api/jobs` | Role-matched job recommendations and filters |
| `/api/quiz` | Role-based technical quiz generation and evaluation |
| `/api` | Dashboard analytics and user insights |

---

## Security Notes

- Never commit `.env` files or API keys to version control.
- `.env` and `.env.*` are excluded via `.gitignore`; only `.env.example` with placeholder values should be tracked.
