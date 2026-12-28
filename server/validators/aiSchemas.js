const { z } = require("zod");

// Validate one multiple-choice question
const quizQuestionSchema = z.object({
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

// Validate the complete quiz
const quizSchema = z.object({
    topic: z.string().min(1),
    questions: z.array(quizQuestionSchema).min(1).max(10),
});

// Validate one AI task recommendation
const recommendationSchema = z.object({
    title: z.string().min(1),
    reason: z.string().min(1),
    priority: z.enum(["Low", "Medium", "High"]),
});

// Validate all recommendations
const recommendationsSchema = z.object({
    recommendations: z.array(recommendationSchema).min(1).max(5),
});

module.exports = {
    quizQuestionSchema,
    quizSchema,
    recommendationSchema,
    recommendationsSchema,
};