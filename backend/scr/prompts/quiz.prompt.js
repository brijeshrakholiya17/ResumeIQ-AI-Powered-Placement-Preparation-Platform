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
 */
export function getQuizGenerationPrompt(rawText, difficulty, questionCount = 10, focusTopic = null) {
    const difficultyInstructions = difficulty === "hard"
        ? `Questions must be HARD. They should require reasoning, application, and deeper understanding. 
           For example: "Given your experience with X at Company Y, which approach would best solve Z?" 
           Avoid simple factual recall — push the candidate to think critically about their own experience.`
        : `Questions should be NORMAL difficulty. Focus on factual recall of skills, technologies, roles, 
           and experiences mentioned in the resume. For example: "Which programming language did you use at Company X?" 
           or "What was your role at Company Y?"`

    const focusInstruction = focusTopic
        ? `IMPORTANT: Focus ALL questions specifically on the topic: "${focusTopic}". Only generate questions related to this area.`
        : `Vary topics across different sections of the resume (skills, experience, projects, education, etc).`

    return `You are an expert technical interviewer and career coach. Based on the resume below, generate exactly ${questionCount} multiple-choice quiz questions to test the candidate's knowledge of their own experience and skills.

## Difficulty: ${difficulty.toUpperCase()}
${difficultyInstructions}

## Topic Focus
${focusInstruction}

## Requirements
- Each question must have EXACTLY 4 answer options (A, B, C, D).
- Only one option is correct (correctIndex is 0-based: 0=A, 1=B, 2=C, 3=D).
- The "topic" field should be a short label like "Python", "Backend Development", "Leadership", "Project Management", etc.
- The "explanation" field should explain WHY the correct answer is right (1-2 sentences).
- All questions must be directly grounded in the resume content — do NOT invent skills or experiences not mentioned.
- Make wrong answers plausible (not obviously incorrect).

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

## Resume:
---
${rawText}
---`
}

/**
 * Build the prompt for AI feedback after the quiz is completed.
 */
export function getQuizFeedbackPrompt(rawText, questions, answers, score, totalQuestions, difficulty) {
    const answeredDetails = questions.map((q, i) => {
        const answer = answers.find(a => a.questionIndex === i)
        const selectedOption = answer ? q.options[answer.selectedIndex]?.text : "Not answered"
        const correctOption = q.options[q.correctIndex]?.text
        const isCorrect = answer?.isCorrect ?? false
        return `Q${i + 1} [${q.topic}]: ${q.text}
  Correct: "${correctOption}"
  User answered: "${selectedOption}" — ${isCorrect ? "✓ CORRECT" : "✗ WRONG"}`
    }).join("\n\n")

    return `You are a career coach reviewing a candidate's quiz performance based on their resume.

## Quiz Info
- Difficulty: ${difficulty}
- Score: ${score} / ${totalQuestions}
- Percentage: ${Math.round((score / totalQuestions) * 100)}%

## Question-by-Question Breakdown:
${answeredDetails}

## Resume (for context):
---
${rawText}
---

Based on the quiz performance above, provide personalized feedback. Return ONLY a valid JSON object:
{
  "summary": "2-3 sentence overall assessment of the performance",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["area to improve 1", "area to improve 2"],
  "topicBreakdown": [
    {
      "topic": "Topic name",
      "correct": <number correct for this topic>,
      "total": <total questions for this topic>,
      "needsImprovement": <true if less than 60% correct in this topic>
    }
  ]
}

Be specific, encouraging, and actionable. Reference the actual resume content in your feedback.`
}
