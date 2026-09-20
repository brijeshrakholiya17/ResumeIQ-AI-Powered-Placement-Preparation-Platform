import { useQuery, useMutation } from "@tanstack/react-query";
import { quizApi } from "@/api/quiz";

export const quizKeys = {
    all: ["quiz"],
    history: () => [...quizKeys.all, "history"],
    detail: (id) => [...quizKeys.all, "detail", id],
};

/**
 * Fetch quiz history for the current user.
 */
export function useQuizHistory() {
    return useQuery({
        queryKey: quizKeys.history(),
        queryFn: () => quizApi.history().then((d) => d.quizzes),
    });
}

/**
 * Fetch a single quiz by ID.
 */
export function useQuiz(quizId) {
    return useQuery({
        queryKey: quizKeys.detail(quizId),
        queryFn: () => quizApi.getOne(quizId).then((d) => d.quiz),
        enabled: !!quizId,
    });
}

/**
 * Mutation: generate a new quiz.
 */
export function useGenerateQuiz({ onSuccess, onError } = {}) {
    return useMutation({
        mutationFn: ({ resumeId, difficulty, focusTopic }) =>
            quizApi.generate(resumeId, difficulty, focusTopic).then((d) => d.quiz),
        onSuccess,
        onError,
    });
}

/**
 * Mutation: submit answers for a quiz.
 */
export function useSubmitQuiz({ onSuccess, onError } = {}) {
    return useMutation({
        mutationFn: ({ quizId, answers }) =>
            quizApi.submit(quizId, answers).then((d) => d.quiz),
        onSuccess,
        onError,
    });
}
