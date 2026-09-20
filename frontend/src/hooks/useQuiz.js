import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { quizApi } from "@/api/quiz";

export const quizKeys = {
    all: ["quiz"],
    history: () => [...quizKeys.all, "history"],
    detail: (id) => [...quizKeys.all, "detail", id],
    role: (resumeId) => [...quizKeys.all, "role", resumeId],
};

/**
 * Fetch or detect the role for a selected resume.
 * Automatically runs analysis if not analyzed before.
 */
export function useResumeRole(resumeId) {
    return useQuery({
        queryKey: quizKeys.role(resumeId),
        queryFn: () => quizApi.getRole(resumeId),
        enabled: !!resumeId,
        staleTime: 5 * 60 * 1000,
    });
}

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
        mutationFn: ({ resumeId, difficulty, focusTopic, role }) =>
            quizApi.generate(resumeId, difficulty, focusTopic, role).then((d) => d.quiz),
        onSuccess,
        onError,
    });
}

/**
 * Mutation: submit answers for a quiz.
 */
export function useSubmitQuiz({ onSuccess, onError } = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ quizId, answers }) =>
            quizApi.submit(quizId, answers).then((d) => d.quiz),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: quizKeys.history() });
            queryClient.setQueryData(quizKeys.detail(data._id), data);
            onSuccess?.(data, variables, context);
        },
        onError,
    });
}

