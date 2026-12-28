import { z } from "zod";

export const quizQuestionSchema = z.object({
    question: z.string().min(1),
    options: z.object({
        A: z.string().min(1),
        B: z.string().min(1),
        C: z.string().min(1),
        D: z.string().min(1),
    }),
    correctAnswer: z.enum(["A", "B", "C", "D"]),
    explanation: z.string().min(1),
});

export const quizSchema = z.object({
    topic: z.string().min(1),
    questions: z.array(quizQuestionSchema).min(1).max(10),
});

export const recommendationSchema = z.object({
    title: z.string().min(1),
    reason: z.string().min(1),
    priority: z.enum(["Low", "Medium", "High"]),
});

export const recommendationsSchema = z.object({
    recommendations: z.array(recommendationSchema).min(1).max(5),
});