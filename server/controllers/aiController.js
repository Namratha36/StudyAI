const {
    explainTopic,
    generateQuiz,
    summarizeNotes,
    recommendTasks,
} = require("../services/aiService");

// Common error handler
function handleAIError(res, error) {
    console.error("AI Controller Error:", error.message);

    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Something went wrong with the AI service.",
    });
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

        const recommendations = await recommendTasks({ subjects, tasks });

        return res.status(200).json({
            success: true,
            message: "Study recommendations generated successfully.",
            data: { recommendations },
        });
    } catch (error) {
        return handleAIError(res, error);
    }
}

module.exports = {
    explainTopicController,
    generateQuizController,
    summarizeNotesController,
    recommendTasksController,
};