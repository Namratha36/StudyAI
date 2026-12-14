
const express = require("express");

const router = express.Router();

// Import controllers
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

// Import validation middleware
const validateTask = require("../middleware/validateTask");

// GET all tasks
router.get("/", getTasks);

// GET one task
router.get("/:id", getTaskById);

// CREATE task with validation
router.post("/", validateTask, createTask);

// UPDATE task with validation
router.put("/:id", validateTask, updateTask);

// DELETE task
router.delete("/:id", deleteTask);

module.exports = router;
