
const { task } = require("../data/sampleData");

// Keep existing sample tasks, but do not expose them
// to newly registered users.
let tasks = task.map((item) => ({
    ...item,
    status:
        item.status === "inprogress"
            ? "in-progress"
            : item.status,
    dueDate: new Date(item.dueDate),
    userId: "system-demo"
}));

// Generate unique numeric task IDs
const generateTaskId = () => {
    return tasks.length
        ? Math.max(...tasks.map(task => task.id)) + 1
        : 1;
};

// 1. Get all tasks belonging to logged-in user
const getTasks = (req, res) => {
    let result = tasks.filter(
        task => task.userId === req.user.id
    );

    // Filter by status
    if (req.query.status) {
        result = result.filter(
            task =>
                task.status.toLowerCase() ===
                req.query.status.toLowerCase()
        );
    }

    // Filter by priority
    if (req.query.priority) {
        result = result.filter(
            task =>
                task.priority.toLowerCase() ===
                req.query.priority.toLowerCase()
        );
    }

    // Sort by due date
    if (req.query.sortBy === "date") {
        const order = req.query.order === "desc" ? -1 : 1;

        result.sort(
            (a, b) =>
                (new Date(a.dueDate) - new Date(b.dueDate)) * order
        );
    }

    res.status(200).json({
        success: true,
        count: result.length,
        data: result
    });
};

// 2. Get a single task belonging to logged-in user
const getTaskById = (req, res) => {
    const id = Number(req.params.id);

    const foundTask = tasks.find(
        task =>
            task.id === id &&
            task.userId === req.user.id
    );

    if (!foundTask) {
        return res.status(404).json({
            success: false,
            message: "Task not found"
        });
    }

    res.status(200).json({
        success: true,
        data: foundTask
    });
};

// 3. Create a task for logged-in user
const createTask = (req, res) => {
    const newTask = {
        id: generateTaskId(),
        title: req.body.title,
        subject: req.body.subject,
        status: req.body.status || "pending",
        priority: req.body.priority || "Medium",
        dueDate: req.body.dueDate
            ? new Date(req.body.dueDate)
            : null,

        // Always use authenticated user ID.
        // Never trust userId from request body.
        userId: req.user.id
    };

    tasks.push(newTask);

    res.status(201).json({
        success: true,
        message: "Task created successfully",
        data: newTask
    });
};

// 4. Update only the logged-in user's task
const updateTask = (req, res) => {
    const id = Number(req.params.id);

    const taskIndex = tasks.findIndex(
        task =>
            task.id === id &&
            task.userId === req.user.id
    );

    if (taskIndex === -1) {
        return res.status(404).json({
            success: false,
            message: "Task not found"
        });
    }

    // Prevent changing task ownership through request body.
    const { userId, id: ignoredId, ...updates } = req.body;

    tasks[taskIndex] = {
        ...tasks[taskIndex],
        ...updates,
        id,
        userId: req.user.id,
        dueDate: updates.dueDate
            ? new Date(updates.dueDate)
            : tasks[taskIndex].dueDate
    };

    res.status(200).json({
        success: true,
        message: "Task updated successfully",
        data: tasks[taskIndex]
    });
};

// 5. Delete only the logged-in user's task
const deleteTask = (req, res) => {
    const id = Number(req.params.id);

    const taskIndex = tasks.findIndex(
        task =>
            task.id === id &&
            task.userId === req.user.id
    );

    if (taskIndex === -1) {
        return res.status(404).json({
            success: false,
            message: "Task not found"
        });
    }

    const deletedTask = tasks.splice(taskIndex, 1)[0];

    res.status(200).json({
        success: true,
        message: "Task deleted successfully",
        data: deletedTask
    });
};

module.exports = {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};
