
import React from "react";
import { Link } from "react-router-dom";
import { useTasks } from "../context/useTasks";

function TaskCard({ task }) {
    const { updateTask } = useTasks();

    const priorityColors = {
        high: "red",
        medium: "orange",
        low: "green",
    };

    const priorityColor =
        priorityColors[(task.priority || "").toLowerCase()] || "gray";

    const handleStatusChange = async (event) => {
        try {
            await updateTask(task._id, {
                status: event.target.value,
            });
        } catch (error) {
            console.error("Failed to update task:", error);
        }
    };

    return (
        <div className="task-card">
            <div className="task-details">
                <h3>{task.title}</h3>
                <p>Subject: {task.subject}</p>
                <p>Status: {task.status || "Pending"}</p>
            </div>

            <span
                className="priority-badge"
                style={{ backgroundColor: priorityColor }}
            >
                {task.priority}
            </span>

            <div className="task-actions">
                <select
    value={task.status || "pending"}
    onChange={handleStatusChange}
>
    <option value="pending">Pending</option>
    <option value="in-progress">In-Progress</option>
    <option value="completed">Completed</option>
</select>
                <Link to={`/tasks/${task._id}`}>
                    View Details
                </Link>
            </div>
        </div>
    );
}

export default React.memo(TaskCard);
