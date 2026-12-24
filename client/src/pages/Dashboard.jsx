
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/useAuth";
import { useTasks } from "../context/useTasks";

import AddTaskForm from "../components/AddTaskForm";
import TaskList from "../components/TaskList";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import StatsBar from "../components/StatsBar";

function Dashboard() {
    const { user, logout } = useAuth();

    const {
        tasks,
        filteredTasks,
        addTask,
        fetchTasks,
        filter,
        setFilter,
        loading,
        error,
    } = useTasks();

    const navigate = useNavigate();

    // Fetch tasks when the dashboard loads
    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    // Create a task through TaskContext
    async function handleAddTask(newTask) {
        await addTask(newTask);
    }

    // Logout
    function handleLogout() {
        logout();
        navigate("/login");
    }

    const filters = [
        { label: "All", value: "All" },
        { label: "Pending", value: "pending" },
        { label: "In Progress", value: "in-progress" },
        { label: "Completed", value: "completed" },
    ];

    return (
        <div className="container">
            <h1>StudyAI Dashboard</h1>

            <h2>
                Welcome, {user?.name || user?.email}!
            </h2>

            <button onClick={handleLogout}>
                Logout
            </button>

            <hr />

            <StatsBar tasks={tasks} />

            <h2>Add a New Task</h2>

            <AddTaskForm onAddTask={handleAddTask} />

            <h2>Your Tasks</h2>

            <div>
                {filters.map((item) => (
                    <button
                        key={item.value}
                        onClick={() => setFilter(item.value)}
                        style={{
                            margin: "5px",
                            fontWeight:
                                filter === item.value ? "bold" : "normal",
                        }}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            {loading && <LoadingSpinner />}

            {error && (
                <ErrorMessage
                    message={error}
                    onRetry={fetchTasks}
                />
            )}

            {!loading && !error && tasks.length === 0 && (
                <EmptyState />
            )}

            {!loading && !error && tasks.length > 0 && (
                <TaskList tasks={filteredTasks} />
            )}
        </div>
    );
}

export default Dashboard;
