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

    const handleStatusChange = (event) => {
        updateTask(task.id, {
            status: event.target.value,
        });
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
                    value={task.status || "Pending"}
                    onChange={handleStatusChange}
                >
                    <option value="Pending">Pending</option>
                    <option value="In-Progress">In-Progress</option>
                    <option value="Completed">Completed</option>
                </select>

                <Link to={`/tasks/${task.id}`}>
                    View Details
                </Link>
            </div>
        </div>
    );
}

export default React.memo(TaskCard);
