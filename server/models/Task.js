
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Task title is required"],
            trim: true
        },

        subject: {
            type: String,
            required: [true, "Subject is required"],
            trim: true
        },

        status: {
            type: String,
            enum: ["pending", "completed", "in-progress"],
            default: "pending"
        },

        priority: {
            type: String,
            enum: ["High", "Medium", "Low"],
            default: "Medium"
        },

        dueDate: {
            type: Date,
            required: [true, "Due date is required"]
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Indexes for faster user-specific task queries
taskSchema.index({ userId: 1, createdAt: -1 });
taskSchema.index({ userId: 1, status: 1 });

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;
