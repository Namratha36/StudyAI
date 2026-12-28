
const Task = require("../models/Task");
const Subject = require("../models/Subject");
const { toolSchemas } = require("./aiTools");

const handlers = {
    async createTask(args, userId) {
        const subjectName = args.subject || "General";

        let subject = await Subject.findOne({
            userId,
            name: {
                $regex: `^${subjectName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                $options: "i"
            }
        });

        if (!subject) {
            subject = await Subject.create({
                name: subjectName,
                userId
            });
        }

        const dueDate = args.dueDate
            ? new Date(args.dueDate)
            : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

        if (Number.isNaN(dueDate.getTime())) {
            throw new Error("Invalid due date.");
        }

        const task = await Task.create({
            title: args.title,
            subject: subject.name,
            subjectId: subject._id,
            priority: args.priority || "Medium",
            dueDate,
            status: "pending",
            userId
        });

        return {
            message: "Task created successfully.",
            task
        };
    },

    async updateTaskStatus(args, userId) {
        const filter = { userId };

        if (args.taskId) {
            filter._id = args.taskId;
        } else {
            filter.title = {
                $regex: args.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i"
            };
        }

        const task = await Task.findOneAndUpdate(
            filter,
            { status: args.status },
            { new: true, runValidators: true }
        );

        if (!task) {
            return { message: "No matching task was found." };
        }

        return {
            message: "Task status updated successfully.",
            task
        };
    },

    async getTaskStats(args, userId) {
        const [total, pending, completed, inProgress] =
            await Promise.all([
                Task.countDocuments({ userId }),
                Task.countDocuments({ userId, status: "pending" }),
                Task.countDocuments({ userId, status: "completed" }),
                Task.countDocuments({ userId, status: "in-progress" })
            ]);

        return {
            total,
            pending,
            completed,
            inProgress
        };
    },

    async searchTasks(args, userId) {
        const filter = { userId };

        if (args.status) {
            filter.status = args.status;
        }

        if (args.query) {
            const safeQuery = args.query.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { title: { $regex: safeQuery, $options: "i" } },
                { subject: { $regex: safeQuery, $options: "i" } }
            ];
        }

        const tasks = await Task.find(filter)
            .populate("subjectId", "name color")
            .sort({ dueDate: 1 })
            .limit(20);

        return {
            count: tasks.length,
            tasks
        };
    }
};

async function executeTool(name, rawArgs, userId) {
    if (!userId) {
        throw new Error("Authenticated user is required.");
    }

    const schema = toolSchemas[name];
    const handler = handlers[name];

    if (!schema || !handler) {
        throw new Error(`Unknown tool: ${name}`);
    }

    // Validate AI-generated arguments before database execution.
    const args = schema.parse(rawArgs || {});

    return handler(args, userId);
}

module.exports = { executeTool };
