const { runAIAgent } = require("../services/aiAgentService");
const {
    explainTopic,
    generateQuiz,
    summarizeNotes,
    recommendTasks,
} = require("../services/aiService");

const { askWithRAG } = require("../services/ragService");

// Common error handler
function handleAIError(res, error) {
    console.error("AI Controller Error:", error.message);

    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Something went wrong with the AI service.",
    });
}

const { streamChatResponse } = require("../services/aiService");

async function streamChatController(req, res) {
    const { question } = req.body;

    if (
        typeof question !== "string" ||
        !question.trim() ||
        question.length > 2000
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide a question between 1 and 2000 characters.",
        });
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    res.flushHeaders();

    try {
        await streamChatResponse(question.trim(), (text) => {
            res.write(`data: ${JSON.stringify({ text })}\n\n`);
        });

        res.write("event: done\ndata: {}\n\n");
        res.end();
    } catch (error) {
        if (!res.destroyed) {
            res.write(
                `event: error\ndata: ${JSON.stringify({
                    message: error.message || "AI response failed.",
                })}\n\n`
            );
            res.end();
        }
    }
}

// 1. Explain a topic
async function explainTopicController(req, res) {
    try {
        const { topic, level } = req.body;

        if (!topic || typeof topic !== "string" || !topic.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid topic.",
            });
        }

        if (topic.length > 300) {
            return res.status(400).json({
                success: false,
                message: "Topic cannot exceed 300 characters.",
            });
        }

        const explanation = await explainTopic(
            topic.trim(),
            level || "beginner"
        );

        return res.status(200).json({
            success: true,
            message: "Topic explained successfully.",
            data: { topic, level: level || "beginner", explanation },
        });
    } catch (error) {
        return handleAIError(res, error);
    }
}

// 2. Generate a quiz
async function generateQuizController(req, res) {
    try {
        const { topic, numberOfQuestions = 5 } = req.body;

        if (!topic || typeof topic !== "string" || !topic.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid topic.",
            });
        }

        if (
            !Number.isInteger(numberOfQuestions) ||
            numberOfQuestions < 1 ||
            numberOfQuestions > 10
        ) {
            return res.status(400).json({
                success: false,
                message: "Number of questions must be between 1 and 10.",
            });
        }

        const quiz = await generateQuiz(topic.trim(), numberOfQuestions);

        return res.status(200).json({
            success: true,
            message: "Quiz generated successfully.",
            data: quiz,
        });
    } catch (error) {
        return handleAIError(res, error);
    }
}

// 3. Summarise notes
async function summarizeNotesController(req, res) {
    try {
        const { notes } = req.body;

        if (!notes || typeof notes !== "string" || !notes.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide your study notes.",
            });
        }

        if (notes.length > 15000) {
            return res.status(400).json({
                success: false,
                message: "Notes cannot exceed 15000 characters.",
            });
        }

        const summary = await summarizeNotes(notes.trim());

        return res.status(200).json({
            success: true,
            message: "Notes summarised successfully.",
            data: { summary },
        });
    } catch (error) {
        return handleAIError(res, error);
    }
}

// 4. Recommend study tasks
async function recommendTasksController(req, res) {
    try {
        const { subjects = [], tasks = [] } = req.body;

        if (!Array.isArray(subjects) || !Array.isArray(tasks)) {
            return res.status(400).json({
                success: false,
                message: "Subjects and tasks must be arrays.",
            });
        }

        if (subjects.length > 50 || tasks.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Too much study data provided.",
            });
        }

        const recommendations = await recommendTasks({
            subjects,
            tasks,
        });

        return res.status(200).json({
            success: true,
            message: "Study recommendations generated successfully.",
            data: recommendations,
        });
    } catch (error) {
        return handleAIError(res, error);
    }
}

// 5. Ask questions using uploaded PDF notes
async function askWithRAGController(req, res) {
    try {
        const { question } = req.body;

        if (
            typeof question !== "string" ||
            !question.trim() ||
            question.length > 2000
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a question between 1 and 2000 characters.",
            });
        }

        const result = await askWithRAG(
            question.trim(),
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Question answered using your study notes.",
            data: result,
        });
    } catch (error) {
        return handleAIError(res, error);
    }
}

/**
 * Handles AI agent requests for task management.
 */
const runAIAgentController = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a message."
            });
        }

        const result = await runAIAgent(message, req.user.id);

        return res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error("AI Agent Error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "AI agent request failed."
        });
    }
};

module.exports = {
    explainTopicController,
    generateQuizController,
    summarizeNotesController,
    recommendTasksController,
    streamChatController,
    askWithRAGController,
    runAIAgentController
};