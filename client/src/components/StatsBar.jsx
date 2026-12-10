function StatsBar({ tasks }) {
    const totalTasks = tasks.length;

    const pendingTasks = tasks.filter(
        (task) => task.status === "Pending"
    ).length;

    const inProgressTasks = tasks.filter(
        (task) => task.status === "In-Progress"
    ).length;

    const completedTasks = tasks.filter(
        (task) => task.status === "Completed"
    ).length;

    return (
        <div className="stats-bar">
            <div className="stat-card">
                <h3>Total Tasks</h3>
                <p>{totalTasks}</p>
            </div>

            <div className="stat-card">
                <h3>Pending</h3>
                <p>{pendingTasks}</p>
            </div>

            <div className="stat-card">
                <h3>In Progress</h3>
                <p>{inProgressTasks}</p>
            </div>

            <div className="stat-card">
                <h3>Completed</h3>
                <p>{completedTasks}</p>
            </div>
        </div>
    );
}

export default StatsBar;
