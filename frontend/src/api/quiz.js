import { apiClient } from "./client";

export const quizApi = {
    /**
     * Generate a new quiz based on resume and role.
     * @param {string} resumeId
     * @param {"normal"|"hard"} difficulty
     * @param {string|null} focusTopic - optional topic to focus on
     * @param {string|null} role - optional target role
     */
    generate: (resumeId, difficulty = "normal", focusTopic = null, role = null) =>
        apiClient.post("/quiz/generate", { resumeId, difficulty, focusTopic, role }),

    /**
     * Submit answers for a quiz.
     * @param {string} quizId
     * @param {{ questionIndex: number, selectedIndex: number }[]} answers
     */
    submit: (quizId, answers) =>
        apiClient.post(`/quiz/${quizId}/submit`, { answers }),

    /**
     * Get quiz history for the current user.
     */
    history: () => apiClient.get("/quiz/history"),

    /**
     * Get a single quiz by ID.
     */
    getOne: (quizId) => apiClient.get(`/quiz/${quizId}`),

    /**
     * Get or auto-analyze the resume and return its role.
     */
    getRole: (resumeId) => apiClient.get(`/quiz/role/${resumeId}`),
};
