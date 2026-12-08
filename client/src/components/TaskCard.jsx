
function TaskCard({ task, onEditTask, onStatusChange }) {
    const priorityColors = {
        high: "red",
        medium: "orange",
        low: "green"
    };

    const handleStatusChange = (event) => {
        onStatusChange({
            ...task,
            status: event.target.value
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
                style={{
                    backgroundColor:
                        priorityColors[task.priority.toLowerCase()] || "gray"
                }}
            >
                {task.priority}
            </span>

            <div className="task-actions">
                <button
                    type="button"
                    onClick={() => onEditTask(task)}
                >
                    Edit
                </button>

                <select
                    value={task.status || "Pending"}
                    onChange={handleStatusChange}
                >
                    <option value="Pending">Pending</option>
                    <option value="In-Progress">In-Progress</option>
                    <option value="Completed">Completed</option>
                </select>
            </div>
        </div>
    );
}

export default TaskCard;
