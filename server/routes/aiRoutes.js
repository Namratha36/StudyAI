const express = require("express");
const router = express.Router();
const aiRateLimiter = require("../middleware/aiRateLimiter");

const { protect } = require("../middleware/auth");

const {
    explainTopicController,
    generateQuizController,
    summarizeNotesController,
    recommendTasksController,
} = require("../controllers/aiController");

// All AI routes require authentication.
router.use(protect);


// Limit AI requests to protect API usage.
router.use(aiRateLimiter);

// POST /api/ai/explain
router.post("/explain", explainTopicController);

// POST /api/ai/quiz
router.post("/quiz", generateQuizController);

// POST /api/ai/summarize
router.post("/summarize", summarizeNotesController);

// POST /api/ai/recommend
router.post("/recommend", recommendTasksController);

module.exports = router;