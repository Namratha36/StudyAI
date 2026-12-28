const { aiTools } = require("./aiTools");
const { executeTool } = require("./toolExecutor");

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

let aiClient;

/**
 * Returns a reusable Gemini API client.
 * @returns {GoogleGenAI}
 */

async function getAIClient() {
    if (!process.env.GEMINI_API_KEY) {
        const error = new Error("Gemini API key is not configured.");
        error.statusCode = 500;
        throw error;
    }

    if (!aiClient) {
        const { GoogleGenAI } = await import("@google/genai");

        aiClient = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });
    }

    return aiClient;
}

/**
 * Runs the StudyAI agent and executes requested tools.
 *
 * @param {string} message - The student's natural-language request.
 * @param {string} userId - Authenticated MongoDB user ID.
 * @returns {Promise<{reply: string, toolCalls: Array}>}
 */
async function runAIAgent(message, userId) {
    if (!message || typeof message !== "string" || !message.trim()) {
        throw new Error("A message is required.");
    }

    if (!userId) {
        throw new Error("Authenticated user is required.");
    }

    const ai = await getAIClient();

    const contents = [
        {
            role: "user",
            parts: [{ text: message.trim() }]
        }
    ];

    const toolCalls = [];
    const MAX_TOOL_ROUNDS = 5;

    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
        const response = await ai.models.generateContent({
            model: MODEL,
            contents,
            config: {
                systemInstruction: `
                    You are StudyAI, an intelligent student productivity assistant.

                    You can manage the student's study tasks using tools.

                    Rules:
                    1. Use createTask when the student asks to create a task.
                    2. Use updateTaskStatus when the student wants to change a task status.
                    3. Use getTaskStats when the student asks about task statistics.
                    4. Use searchTasks when the student wants to find tasks.
                    5. Never claim a task was created or updated unless the tool succeeds.
                    6. Ask a short clarification if the task is ambiguous.
                    7. Use simple English in your final response.
                    8. Never access another student's information.
                `,
                tools: [
                    {
                        functionDeclarations: aiTools
                    }
                ],
                temperature: 0.2
            }
        });

        const modelContent = response.candidates?.[0]?.content;

        if (!modelContent) {
            throw new Error("Gemini returned an empty response.");
        }

        const functionCalls = (modelContent.parts || [])
            .filter(part => part.functionCall)
            .map(part => part.functionCall);

        // No tool requested: return Gemini's normal answer.
        if (functionCalls.length === 0) {
            return {
                reply: response.text || "I'm unable to generate a response.",
                toolCalls
            };
        }

        // Keep Gemini's function-call response in the conversation history.
        contents.push(modelContent);

        const functionResponses = [];

        for (const call of functionCalls) {
            try {
                const result = await executeTool(
                    call.name,
                    call.args,
                    userId
                );

                toolCalls.push({
                    name: call.name,
                    success: true
                });

                functionResponses.push({
                    functionResponse: {
                        name: call.name,
                        response: {
                            result: JSON.parse(JSON.stringify(result))
                        }
                    }
                });
            } catch (error) {
                console.error(`AI tool execution failed (${call.name}):`, error.message);
                toolCalls.push({
                    name: call.name,
                    success: false
                });

                functionResponses.push({
                    functionResponse: {
                        name: call.name,
                        response: {
                            error: error.name === "ZodError"
                                ? "Invalid tool arguments. Please provide valid values."
                                : error.message
                        }
                    }
                });
            }
        }

        // Send tool results back to Gemini so it can formulate an answer.
        contents.push({
            role: "user",
            parts: functionResponses
        });
    }

    return {
        reply: "I've reached the tool execution limit. Please try a simpler request.",
        toolCalls
    };
}

module.exports = { runAIAgent };
