const rateLimit = require("express-rate-limit");

const aiRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 20, // Maximum 20 requests per window
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many AI requests. Please try again after 15 minutes.",
    },
});

module.exports = aiRateLimiter;