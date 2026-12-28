
const { z } = require("zod");

// Zod schemas validate every argument before execution.
const createTaskSchema = z.object({
    title: z.string().trim().min(1).max(200),
    subject: z.string().trim().min(1).max(100).optional(),
    priority: z.enum(["High", "Medium", "Low"]).optional(),
    dueDate: z.string().optional().refine(
    (value) => value === undefined || !Number.isNaN(Date.parse(value)),
    "Due date must be a valid date."
)
}).strict();

const updateTaskStatusSchema = z.object({
    taskId: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
    title: z.string().trim().min(1).optional(),
    status: z.enum(["pending", "completed", "in-progress"])
}).strict().refine(
    (data) => data.taskId || data.title,
    "Provide either taskId or title."
);

const getTaskStatsSchema = z.object({}).strict();

const searchTasksSchema = z.object({
    query: z.string().trim().min(1).max(100).optional(),
    status: z.enum(["pending", "completed", "in-progress"]).optional()
}).strict().refine(
    (data) => data.query || data.status,
    "Provide a search query or status."
);

// Gemini function declarations.
const aiTools = [
    {
        name: "createTask",
        description: "Create a new study task for the student.",
        parameters: {
            type: "OBJECT",
            properties: {
                title: { type: "STRING", description: "Task title" },
                subject: { type: "STRING", description: "Subject name" },
                priority: {
                    type: "STRING",
                    enum: ["High", "Medium", "Low"]
                },
                dueDate: {
                    type: "STRING",
                    description: "Due date in ISO format"
                }
            },
            required: ["title"]
        }
    },
    {
        name: "updateTaskStatus",
        description: "Update the status of an existing task.",
        parameters: {
            type: "OBJECT",
            properties: {
                taskId: { type: "STRING" },
                title: { type: "STRING" },
                status: {
                    type: "STRING",
                    enum: ["pending", "completed", "in-progress"]
                }
            },
            required: ["status"]
        }
    },
    {
        name: "getTaskStats",
        description: "Get the student's task statistics.",
        parameters: {
            type: "OBJECT",
            properties: {}
        }
    },
    {
        name: "searchTasks",
        description: "Search the student's tasks by title, subject or status.",
        parameters: {
            type: "OBJECT",
            properties: {
                query: { type: "STRING" },
                status: {
                    type: "STRING",
                    enum: ["pending", "completed", "in-progress"]
                }
            }
        }
    }
];

const toolSchemas = {
    createTask: createTaskSchema,
    updateTaskStatus: updateTaskStatusSchema,
    getTaskStats: getTaskStatsSchema,
    searchTasks: searchTasksSchema
};

module.exports = { aiTools, toolSchemas };
