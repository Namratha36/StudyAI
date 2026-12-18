
const express = require("express");
const router = express.Router();

const {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
} = require("../controllers/taskController");

const validateTask = require("../middleware/validateTask");
const { protect } = require("../middleware/auth");

// Protect every task endpoint
router.use(protect);

// GET all tasks with pagination
router.get("/", getAllTasks);

// GET task by ID
router.get("/:id", getTaskById);

// CREATE task
router.post("/", validateTask, createTask);

// UPDATE task
router.put("/:id", validateTask, updateTask);

// DELETE task
router.delete("/:id", deleteTask);

module.exports = router;
