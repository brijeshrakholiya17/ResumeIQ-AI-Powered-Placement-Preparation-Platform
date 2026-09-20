import { z } from "zod"

/**
 * Zod schema for the LLM quiz generation response.
 */
export const quizGenerationSchema = z.object({
    questions: z.array(
        z.object({
            text: z.string(),
            options: z.array(z.object({ text: z.string() })).length(4),
            correctIndex: z.number().min(0).max(3),
            topic: z.string().optional().default("General"),
            explanation: z.string().optional().default("")
        })
    ).min(1).max(15)
})

/**
 * Zod schema for the AI feedback response after quiz submission.
 */
export const quizFeedbackSchema = z.object({
    summary: z.string(),
    strengths: z.array(z.string()).optional().default([]),
    improvements: z.array(z.string()).optional().default([]),
    topicBreakdown: z.array(
        z.object({
            topic: z.string(),
            correct: z.number(),
            total: z.number(),
            needsImprovement: z.boolean()
        })
    ).optional().default([])
})

/**
 * Build the prompt to generate quiz questions from a resume.
 * Strictly generates role-based technical, architectural, and domain questions.
 * Strictly forbids personal, biographical, or resume-text trivia questions.
 */
export function getQuizGenerationPrompt(rawText, role = "Software Engineer", difficulty = "normal", questionCount = 10, focusTopic = null) {
    const roleTitle = role || "Software Engineer";

    const difficultyInstructions = difficulty === "hard"
        ? `Questions must be HARD, senior-level interview questions for a "${roleTitle}".
           Focus on advanced architecture, system design trade-offs, concurrency/scalability bottlenecks, tricky edge cases, deep debugging, and performance optimization.
           Avoid straightforward syntax questions — test deep practical competence and engineering judgment.`
        : `Questions should be NORMAL difficulty technical interview questions for a "${roleTitle}".
           Focus on core conceptual understanding, standard patterns, framework/language mechanics, best practices, and practical problem solving.`;

    const focusInstruction = focusTopic
        ? `IMPORTANT: Focus ALL questions specifically on the topic: "${focusTopic}" within the context of a "${roleTitle}".`
        : `Cover a balanced range of technical competencies, tools, frameworks, and practical problem-solving areas relevant to a "${roleTitle}".`;

    return `You are a Principal Technical Interviewer conducting a professional technical assessment for a candidate targeting the role of: "${roleTitle}".

Based on the candidate's resume (provided below to understand their technical stack, domain, and experience level), generate exactly ${questionCount} multiple-choice technical interview questions for the role of "${roleTitle}".

## CRITICAL RULES - STRICTLY ENFORCED:
1. ROLE-BASED TECHNICAL & DOMAIN QUESTIONS ONLY:
   - Every single question must test actual technical skills, domain concepts, architecture, problem-solving, or engineering judgment required for a "${roleTitle}".
   - Frame questions as real technical interview problems (e.g., "When optimizing component re-renders with heavy state updates, what is the trade-off of using memoization?", "In a high-throughput microservices architecture, how should distributed transactions be handled across independent databases?", "Which indexing strategy is optimal for high-frequency time-series queries?").

2. STRICTLY FORBIDDEN - ABSOLUTELY NO PERSONAL OR RESUME TRIVIA:
   - NEVER ask personal, biographical, or background trivia about the candidate.
   - DO NOT ask questions like: "Which university did you study at?", "Where did you graduate from?", "What degree do you hold?", "Which company did you work for in 2021?", "What programming language did you add to your resume?", "What was your title at company X?", "Which certification did you list?".
   - DO NOT ask "meta" questions about what words are written on the resume document.
   - All questions must be valid technical/professional interview questions that any qualified "${roleTitle}" could be asked in an interview.

## Difficulty: ${difficulty.toUpperCase()}
${difficultyInstructions}

## Topic Focus
${focusInstruction}

## Requirements
- Each question must have EXACTLY 4 answer options (A, B, C, D).
- Only one option is correct (correctIndex is 0-based: 0=A, 1=B, 2=C, 3=D).
- The "topic" field should be a concise technical topic label (e.g., "React State Management", "Database Indexing", "REST vs GraphQL", "Concurrency", "System Design", "Cloud Infrastructure").
- The "explanation" field should explain WHY the correct answer is right and why other options are suboptimal (1-2 sentences).
- Make wrong answers plausible and technically thoughtful.

## Output Format
Return ONLY a valid JSON object with this exact structure:
{
  "questions": [
    {
      "text": "Question text here?",
      "options": [
        { "text": "Option A" },
        { "text": "Option B" },
        { "text": "Option C" },
        { "text": "Option D" }
      ],
      "correctIndex": 0,
      "topic": "Topic label",
      "explanation": "Explanation of the correct answer."
    }
  ]
}

## Candidate Resume (for tech stack and domain context):
---
${rawText}
---`
}

/**
 * Build the prompt for AI feedback after the quiz is completed.
 */
export function getQuizFeedbackPrompt(rawText, role = "Software Engineer", questions, answers, score, totalQuestions, difficulty) {
    const answeredDetails = questions.map((q, i) => {
        const answer = answers.find(a => a.questionIndex === i)
        const selectedOption = answer ? q.options[answer.selectedIndex]?.text : "Not answered"
        const correctOption = q.options[q.correctIndex]?.text
        const isCorrect = answer?.isCorrect ?? false
        return `Q${i + 1} [${q.topic}]: ${q.text}
  Correct: "${correctOption}"
  User answered: "${selectedOption}" — ${isCorrect ? "✓ CORRECT" : "✗ WRONG"}`
    }).join("\n\n")

    return `You are a Principal Engineering Hiring Manager reviewing a candidate's technical interview quiz performance for the role of: "${role}".

## Quiz Info
- Target Role: ${role}
- Difficulty: ${difficulty}
- Score: ${score} / ${totalQuestions}
- Percentage: ${Math.round((score / totalQuestions) * 100)}%

## Question-by-Question Breakdown:
${answeredDetails}

## Candidate Resume (for context):
---
${rawText}
---

Based on the technical performance above in relation to the "${role}" role, provide personalized, actionable feedback. Return ONLY a valid JSON object:
{
  "summary": "2-3 sentence assessment of the candidate's technical readiness for the ${role} role",
  "strengths": ["technical strength 1", "technical strength 2"],
  "improvements": ["technical area to improve 1", "technical area to improve 2"],
  "topicBreakdown": [
    {
      "topic": "Topic name",
      "correct": <number correct for this topic>,
      "total": <total questions for this topic>,
      "needsImprovement": <true if less than 60% correct in this topic>
    }
  ]
}

Be specific, encouraging, and actionable. Focus on technical mastery and role expectations.`
}
