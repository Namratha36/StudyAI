
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useTasks } from "../context/useTasks";

function TaskCard({ task }) {
    const { updateTask, deleteTask } = useTasks();

    const [isEditing, setIsEditing] = useState(false);
    const [title, setTitle] = useState(task.title);
    const [status, setStatus] = useState(
        task.status || "pending"
    );
    const [error, setError] = useState("");

    const priorityColors = {
        high: "red",
        medium: "orange",
        low: "green",
    };

    const priorityColor =
        priorityColors[(task.priority || "").toLowerCase()] || "gray";

    // Save edited task
    const handleSave = async () => {
        if (!title.trim()) {
            setError("Task title cannot be empty");
            return;
        }

        try {
            setError("");

            await updateTask(task._id, {
                title: title.trim(),
                status,
            });

            setIsEditing(false);
        } catch (error) {
            setError(error.message || "Failed to update task");
        }
    };

    // Cancel editing
    const handleCancel = () => {
        setTitle(task.title);
        setStatus(task.status || "pending");
        setError("");
        setIsEditing(false);
    };

    // Delete task after confirmation
    const handleDelete = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        try {
            setError("");
            await deleteTask(task._id);
        } catch (error) {
            setError(error.message || "Failed to delete task");
        }
    };

    return (
        <div className="task-card">
            <div className="task-details">
                {isEditing ? (
                    <>
                        <input
                            type="text"
                            value={title}
                            maxLength={100}
                            onChange={(event) =>
                                setTitle(event.target.value)
                            }
                            placeholder="Task title"
                        />

                        <select
                            value={status}
                            onChange={(event) =>
                                setStatus(event.target.value)
                            }
                        >
                            <option value="pending">Pending</option>
                            <option value="in-progress">In-Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </>
                ) : (
                    <>
                        <h3>{task.title}</h3>
                        <p>Subject: {task.subject}</p>
                        <p>Status: {task.status || "pending"}</p>
                    </>
                )}
            </div>

            <span
                className="priority-badge"
                style={{ backgroundColor: priorityColor }}
            >
                {task.priority}
            </span>

            {error && (
                <p className="error-message">{error}</p>
            )}

            <div className="task-actions">
                {isEditing ? (
                    <>
                        <button onClick={handleSave}>
                            Save
                        </button>

                        <button onClick={handleCancel}>
                            Cancel
                        </button>
                    </>
                ) : (
                    <>
                        <button onClick={() => setIsEditing(true)}>
                            Edit
                        </button>

                        <button onClick={handleDelete}>
                            Delete
                        </button>

                        <Link to={`/tasks/${task._id}`}>
                            View Details
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
}

export default React.memo(TaskCard);
