const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

let aiClient;

async function getAIClient() {
    if (!process.env.GEMINI_API_KEY) {
        const error = new Error("Gemini API key is not configured");
        error.statusCode = 500;
        throw error;
    }

    if (!aiClient) {
        const { GoogleGenAI } = await import("@google/genai");
        aiClient = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY,
        });
    }

    return aiClient;
}

async function generateAIResponse(prompt, config = {}) {
    try {
        const ai = await getAIClient();

        const response = await ai.models.generateContent({
            model: MODEL,
            contents: prompt,
            config,
        });

        return response.text;
    } catch (error) {
        console.error("Gemini API Error:", error.message);

        if (error.statusCode) throw error;

        const status = Number(error.status || error.statusCode);
        const aiError = new Error(
            status === 429
                ? "AI rate limit reached. Please try again later."
                : status === 503
                    ? "AI service is temporarily unavailable."
                    : "Failed to generate AI response."
        );

        aiError.statusCode =
            status === 429 ? 429 :
            status === 503 ? 503 :
            status === 400 ? 400 : 502;

        throw aiError;
    }
}

async function explainTopic(topic, level = "beginner") {
    const prompt = `
        Explain "${topic}" to a ${level}-level student.
        Use simple English, step-by-step explanations,
        practical examples, important points and a short recap.
    `;

    return generateAIResponse(prompt);
}

async function generateQuiz(topic, numberOfQuestions = 5) {
    const prompt = `
        Create exactly ${numberOfQuestions} multiple-choice questions
        about "${topic}".

        Return only valid JSON:
        {
          "topic": "${topic}",
          "questions": [
            {
              "question": "Question text",
              "options": {
                "A": "Option A",
                "B": "Option B",
                "C": "Option C",
                "D": "Option D"
              },
              "correctAnswer": "A",
              "explanation": "Explanation"
            }
          ]
        }

        Each question must have four options.
        correctAnswer must be A, B, C or D.
        Do not include Markdown.
    `;

    const response = await generateAIResponse(prompt, {
        responseMimeType: "application/json",
        temperature: 0.4,
    });

    try {
        const quiz = JSON.parse(response);

        if (
            !quiz ||
            !Array.isArray(quiz.questions) ||
            quiz.questions.length !== numberOfQuestions
        ) {
            throw new Error("Invalid quiz structure");
        }

        for (const question of quiz.questions) {
            if (
                !question.question ||
                !question.options ||
                !["A", "B", "C", "D"].every(
                    key => typeof question.options[key] === "string"
                ) ||
                !["A", "B", "C", "D"].includes(question.correctAnswer) ||
                !question.explanation
            ) {
                throw new Error("Invalid quiz question");
            }
        }

        return quiz;
    } catch {
        const error = new Error("Gemini returned invalid quiz JSON");
        error.statusCode = 502;
        throw error;
    }
}

async function summarizeNotes(notes) {
    const prompt = `
        Summarise these study notes using simple English.
        Include headings, bullet points, main ideas and definitions.

        Notes:
        ${notes}
    `;

    return generateAIResponse(prompt);
}

async function recommendTasks({ subjects = [], tasks = [] }) {
    const prompt = `
        You are an AI study planner.

        Student subjects:
        ${JSON.stringify(subjects)}

        Existing tasks:
        ${JSON.stringify(tasks)}

        Recommend 3 to 5 useful study tasks.
        Prioritise pending work, avoid duplicates,
        and provide a short reason for each recommendation.
        Use simple English.
    `;

    return generateAIResponse(prompt);
}

module.exports = {
    explainTopic,
    generateQuiz,
    summarizeNotes,
    recommendTasks,
};