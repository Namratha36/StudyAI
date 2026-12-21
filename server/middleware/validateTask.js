
const mongoose = require("mongoose");

const validateTask = (req, res, next) => {
    const {
        title,
        subject,
        subjectId,
        status,
        priority,
        dueDate
    } = req.body;

    const errors = [];
    const isCreate = req.method === "POST";

    // Validate title
    if (isCreate || title !== undefined) {
        if (typeof title !== "string" || !title.trim()) {
            errors.push("Title is required");
        } else if (title.trim().length > 100) {
            errors.push("Title cannot exceed 100 characters");
        }
    }

    // Validate subject
    if (
        isCreate ||
        subject !== undefined ||
        subjectId !== undefined
    ) {
        const hasSubjectName =
            typeof subject === "string" && subject.trim();

        const hasSubjectId =
            typeof subjectId === "string" &&
            mongoose.Types.ObjectId.isValid(subjectId);

        if (!hasSubjectName && !hasSubjectId) {
            errors.push("A valid subject or subjectId is required");
        }

        if (
            subjectId !== undefined &&
            subjectId !== null &&
            subjectId !== "" &&
            !hasSubjectId
        ) {
            errors.push("Invalid subject ID");
        }
    }

    // Validate status
    const validStatuses = [
        "pending",
        "completed",
        "in-progress"
    ];

    if (status !== undefined) {
        if (
            typeof status !== "string" ||
            !validStatuses.includes(status.toLowerCase())
        ) {
            errors.push(
                "Status must be pending, completed, or in-progress"
            );
        } else {
            req.body.status = status.toLowerCase();
        }
    }

    // Validate priority
    const validPriorities = ["high", "medium", "low"];

    if (isCreate || priority !== undefined) {
        if (
            typeof priority !== "string" ||
            !validPriorities.includes(priority.toLowerCase())
        ) {
            errors.push("Priority must be High, Medium, or Low");
        } else {
            req.body.priority =
                priority.charAt(0).toUpperCase() +
                priority.slice(1).toLowerCase();
        }
    }

    // Validate due date
    if (isCreate || dueDate !== undefined) {
        if (
            typeof dueDate !== "string" ||
            !dueDate.trim() ||
            Number.isNaN(Date.parse(dueDate))
        ) {
            errors.push("A valid due date is required");
        }
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    next();
};

module.exports = validateTask;
