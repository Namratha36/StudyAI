
function TaskCard({ task }) {
    // Set badge color based on priority
    const priorityColors = {
        high: "red",
        medium: "orange",
        low: "green"
    };

    return (
        <div className="task-card">
            <div className="task-details">
                <h3>{task.title}</h3>

                <p>Subject: {task.subject}</p>

                <p>
                    Status: {task.status || "Pending"}
                </p>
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
        </div>
    );
}

export default TaskCard;
