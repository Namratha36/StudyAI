
const validateTask = (req, res, next) => {
  const { title, subject, status, priority, dueDate } = req.body;

  const errors = [];

  // Validate title
  if (typeof title !== "string" || !title.trim()) {
    errors.push("Title is required");
  } else if (title.trim().length > 100) {
    errors.push("Title cannot exceed 100 characters");
  }

  // Validate subject
  if (typeof subject !== "string" || !subject.trim()) {
    errors.push("Subject is required");
  }

  // Validate status
  const validStatuses = [
    "pending",
    "completed",
    "in-progress",
  ];

  if (
    status !== undefined &&
    !validStatuses.includes(
      typeof status === "string" ? status.toLowerCase() : ""
    )
  ) {
    errors.push("Status must be pending, completed, or in-progress");
  }

  // Validate priority
  const validPriorities = ["high", "medium", "low"];

  if (typeof priority === "string") {
    req.body.priority =
        priority.charAt(0).toUpperCase() +
        priority.slice(1).toLowerCase();
  } else {
    errors.push("Priority must be High, Medium, or Low");
  }

  // Validate due date
  if (
    typeof dueDate !== "string" ||
    !dueDate.trim() ||
    Number.isNaN(Date.parse(dueDate))
  ) {
    errors.push("A valid due date is required");
  }

  // Return validation errors
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  next();
};

module.exports = validateTask;
