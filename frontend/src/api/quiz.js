import { apiClient } from "./client";

export const quizApi = {
    /**
     * Generate a new quiz.
     * @param {string} resumeId
     * @param {"normal"|"hard"} difficulty
     * @param {string|null} focusTopic - optional topic to focus on
     */
    generate: (resumeId, difficulty = "normal", focusTopic = null) =>
        apiClient.post("/quiz/generate", { resumeId, difficulty, focusTopic }),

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
};
