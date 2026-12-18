
const Task = require("../models/Task");

// GET all tasks with pagination
const getAllTasks = async (req, res, next) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1);
        const limit = Math.min(
            Math.max(parseInt(req.query.limit) || 10, 1),
            100
        );

        const skip = (page - 1) * limit;

        // Only retrieve tasks belonging to the logged-in user
        const filter = { userId: req.user.id };

        const [tasks, total] = await Promise.all([
            Task.find(filter)
                .sort({ dueDate: 1 })
                .skip(skip)
                .limit(limit),

            Task.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            count: tasks.length,
            total,
            page,
            pages: Math.ceil(total / limit),
            data: tasks
        });
    } catch (error) {
        next(error);
    }
};

// GET a single task by ID
const getTaskById = async (req, res, next) => {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            data: task
        });
    } catch (error) {
        next(error);
    }
};

// CREATE a task
const createTask = async (req, res, next) => {
    try {
        const { title, subject, status, priority, dueDate } = req.body;

        const task = await Task.create({
            title,
            subject,
            status,
            priority,
            dueDate,
            userId: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: task
        });
    } catch (error) {
        next(error);
    }
};

// UPDATE a task
const updateTask = async (req, res, next) => {
    try {
        const allowedFields = [
            "title",
            "subject",
            "status",
            "priority",
            "dueDate"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: task
        });
    } catch (error) {
        next(error);
    }
};

// DELETE a task
const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};
