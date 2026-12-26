const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const authRoutes = require("./routes/authRoutes");
const cors = require("cors");

// Import database connection
const connectDB = require("./config/database");

// Import routes
const taskRoutes = require("./routes/taskRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const statsRoutes = require("./routes/statsRoutes");
const aiRoutes = require("./routes/aiRoutes");


// Import middleware
const logger = require("./middleware/logger");

const {
    notFound,
    errorHandler,
} = require("./middleware/errorHandler");

// Load environment variables
// dotenv.config();

// Initialize Express application
const app = express();

// Global middleware
// Global middleware
app.use(
    cors({
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

app.use(express.json());
app.use(logger);

// Health check route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "StudyAI Backend is running successfully!",
    });
});
// Authentication API routes
app.use("/api/auth", authRoutes);

// Task API routes
app.use("/api/tasks", taskRoutes);

// Subject API routes
app.use("/api/subjects", subjectRoutes);

// Dashboard statistics API
app.use("/api/stats", statsRoutes);

// AI Study Assistant API routes
app.use("/api/ai", aiRoutes);

// Handle invalid routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

// Start server only after MongoDB connects
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`StudyAI server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
    }
};

startServer();
