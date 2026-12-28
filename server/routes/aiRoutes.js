const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const { uploadPdfController } = require("../controllers/noteController");
const aiRateLimiter = require("../middleware/aiRateLimiter");

const { protect } = require("../middleware/auth");

const {
    explainTopicController,
    generateQuizController,
    summarizeNotesController,
    recommendTasksController,
    streamChatController,
    askWithRAGController,
    runAIAgentController,
} = require("../controllers/aiController");



// All AI routes require authentication.
router.use(protect);


// Limit AI requests to protect API usage.
router.use(aiRateLimiter);

// POST /api/ai/stream
router.post("/chat/stream", streamChatController);

// POST /api/ai/explain
router.post("/explain", explainTopicController);

// POST /api/ai/notes/upload
router.post("/notes/upload", upload.single("file"), uploadPdfController);

// POST /api/ai/quiz
router.post("/quiz", generateQuizController);

// POST /api/ai/summarize
router.post("/summarize", summarizeNotesController);

// POST /api/ai/recommend
router.post("/recommend", recommendTasksController);

// POST /api/ai/ask
router.post("/ask", askWithRAGController);

router.post("/agent", runAIAgentController);


module.exports = router;