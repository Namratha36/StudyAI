
const express = require("express");

const router = express.Router();

const {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
} = require("../controllers/taskController");

const validateTask = require("../middleware/validateTask");
const protect = require("../middleware/auth");

// Protect every task endpoint
router.use(protect);

// GET all tasks
router.get("/", getTasks);

// GET task by ID
router.get("/:id", getTaskById);

// CREATE task
router.post("/", validateTask, createTask);

// UPDATE task
router.put("/:id", validateTask, updateTask);

// DELETE task
router.delete("/:id", deleteTask);

module.exports = router;
