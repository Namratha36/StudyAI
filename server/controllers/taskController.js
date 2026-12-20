
const mongoose = require("mongoose");
const Task = require("../models/Task");
const Subject = require("../models/Subject");

// GET all tasks with pagination, search and filters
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

        // Search by task title or subject name
        if (req.query.search) {
            filter.$or = [
                { title: { $regex: req.query.search, $options: "i" } },
                { subject: { $regex: req.query.search, $options: "i" } }
            ];
        }

        // Filter by status
        if (req.query.status) {
            filter.status = req.query.status;
        }

        // Filter by priority
        if (req.query.priority) {
            filter.priority = req.query.priority;
        }

        // Filter by subject ID or subject name
        const subjectFilter = req.query.subjectId || req.query.subject;

        if (subjectFilter) {
            if (mongoose.Types.ObjectId.isValid(subjectFilter)) {
                filter.subjectId = subjectFilter;
            } else {
                filter.subject = {
                    $regex: subjectFilter,
                    $options: "i"
                };
            }
        }

        // Filter by due date range
        if (req.query.startDate || req.query.endDate) {
            filter.dueDate = {};

            if (req.query.startDate) {
                const startDate = new Date(req.query.startDate);

                if (isNaN(startDate.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid startDate"
                    });
                }

                filter.dueDate.$gte = startDate;
            }

            if (req.query.endDate) {
                const endDate = new Date(req.query.endDate);

                if (isNaN(endDate.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid endDate"
                    });
                }

                endDate.setHours(23, 59, 59, 999);
                filter.dueDate.$lte = endDate;
            }
        }

        const [tasks, total] = await Promise.all([
            Task.find(filter)
                .populate("subjectId", "name description color")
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
        }).populate("subjectId", "name description color");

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
        const {
            title,
            subject,
            subjectId,
            status,
            priority,
            dueDate
        } = req.body;

        let selectedSubject;

        // If subjectId is provided, find the selected subject
        if (subjectId) {
            selectedSubject = await Subject.findOne({
                _id: subjectId,
                userId: req.user.id
            });

            if (!selectedSubject) {
                return res.status(404).json({
                    success: false,
                    message: "Subject not found"
                });
            }
        } else {
            // Find subject using its name
            selectedSubject = await Subject.findOne({
                userId: req.user.id,
                name: {
                    $regex: `^${subject.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                    $options: "i"
                }
            });

            // Create subject if it does not exist
            if (!selectedSubject) {
                selectedSubject = await Subject.create({
                    name: subject.trim(),
                    userId: req.user.id
                });
            }
        }

        const task = await Task.create({
            title,
            subject: selectedSubject.name,
            subjectId: selectedSubject._id,
            status,
            priority,
            dueDate,
            userId: req.user.id
        });

        const populatedTask = await Task.findById(task._id)
            .populate("subjectId", "name description color");

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: populatedTask
        });
    } catch (error) {
        next(error);
    }
};



// UPDATE a task

const updateTask = async (req, res, next) => {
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

        const allowedFields = [
            "title",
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

        // Update subject reference
        if (
            req.body.subjectId !== undefined ||
            req.body.subject !== undefined
        ) {
            let selectedSubject;

            if (req.body.subjectId) {
                selectedSubject = await Subject.findOne({
                    _id: req.body.subjectId,
                    userId: req.user.id
                });
            } else if (req.body.subject) {
                selectedSubject = await Subject.findOne({
                    userId: req.user.id,
                    name: {
                        $regex: `^${req.body.subject.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                        $options: "i"
                    }
                });

                if (!selectedSubject) {
                    selectedSubject = await Subject.create({
                        name: req.body.subject.trim(),
                        userId: req.user.id
                    });
                }
            }

            if (!selectedSubject) {
                return res.status(404).json({
                    success: false,
                    message: "Subject not found"
                });
            }

            updates.subject = selectedSubject.name;
            updates.subjectId = selectedSubject._id;
        }

        const updatedTask = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        ).populate("subjectId", "name description color");

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: updatedTask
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
