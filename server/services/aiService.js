const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

let aiClient;

const {
    quizSchema,
    recommendationsSchema,
} = require("../validators/aiSchemas");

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

async function streamChatResponse(question, onChunk) {
    const ai = await getAIClient();

    const prompt = `
        You are StudyAI, a helpful AI study assistant.

        Answer the student's question using simple English.
        Explain concepts step by step and include examples when useful.

        Student question:
        ${question}
    `;

    try {
        const stream = await ai.models.generateContentStream({
            model: MODEL,
            contents: prompt,
        });

        for await (const chunk of stream) {
            const text = chunk.text;

            if (text) {
                onChunk(text);
            }
        }
    } catch (error) {
        console.error("Gemini streaming error:", error.message);

        const streamError = new Error(
            "Failed to generate the AI response."
        );
        streamError.statusCode = 502;
        throw streamError;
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

        Return only valid JSON in this structure:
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
        const parsed = JSON.parse(response);
        const validated = quizSchema.parse(parsed);

        if (validated.questions.length !== numberOfQuestions) {
            throw new Error("Incorrect number of quiz questions");
        }

        return validated;
    } catch (error) {
        const validationError = new Error(
            "Gemini returned invalid quiz data."
        );
        validationError.statusCode = 502;
        throw validationError;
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
        Prioritise pending work and avoid duplicates.

        Return only valid JSON:
        {
          "recommendations": [
            {
              "title": "Study JavaScript arrays",
              "reason": "You have not completed this topic.",
              "priority": "High"
            }
          ]
        }

        Priority must be Low, Medium or High.
        Do not include Markdown.
    `;

    const response = await generateAIResponse(prompt, {
        responseMimeType: "application/json",
        temperature: 0.4,
    });

    try {
        const parsed = JSON.parse(response);
        return recommendationsSchema.parse(parsed);
    } catch (error) {
        const validationError = new Error(
            "Gemini returned invalid recommendation data."
        );
        validationError.statusCode = 502;
        throw validationError;
    }
}

// Generate an embedding for a document chunk or question
async function generateEmbedding(text, taskType = "RETRIEVAL_DOCUMENT") {
    try {
        const ai = await getAIClient();

        const response = await ai.models.embedContent({
            model: "gemini-embedding-001",
            contents: text,
            config: {
                taskType,
                outputDimensionality: 768,
            },
        });

        const embedding = response.embeddings?.[0]?.values;

        if (!embedding || embedding.length === 0) {
            throw new Error("Gemini returned an empty embedding.");
        }

        return embedding;
    } catch (error) {
        console.error("Embedding error:", error.message);

        const embeddingError = new Error(
            "Failed to generate text embedding."
        );

        embeddingError.statusCode = 502;
        throw embeddingError;
    }
}


module.exports = {
    generateAIResponse,
    explainTopic,
    generateQuiz,
    summarizeNotes,
    recommendTasks,
    streamChatResponse,
    generateEmbedding,
};