import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getTasks, createTask } from "../services/taskService";
import { useAuth } from "../context/useAuth";
import { useTasks } from "../context/useTasks";

import AddTaskForm from "../components/AddTaskForm";
import TaskList from "../components/TaskList";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import StatsBar from "../components/StatsBar";

import useFetch from "../hooks/useFetch";


function Dashboard() {
    const { user, logout } = useAuth();

    const {
    tasks,
    filteredTasks,
    replaceTasks,
    filter,
    setFilter,
} = useTasks();



    const navigate = useNavigate();

    const {
        data: fetchedTasks,
        loading,
        error,
        refetch,
    } = useFetch(getTasks);

    // Synchronize fetched tasks with TaskContext
   useEffect(() => {
    if (
        Array.isArray(fetchedTasks) &&
        (fetchedTasks.length > 0 || tasks.length === 0)
    ) {
        replaceTasks(fetchedTasks);
    }
}, [fetchedTasks, tasks.length, replaceTasks]);

async function handleAddTask(newTask) {
    try {
        const savedTask = await createTask(newTask);

        replaceTasks([
            ...tasks,
            savedTask,
        ]);
    } catch (error) {
        console.error("Failed to create task:", error);
    }
}


    function handleLogout() {
        logout();
        navigate("/login");
    }

    const filters = [
        "All",
        "Pending",
        "In-Progress",
        "Completed",
    ];

    return (
        <div className="container">
            <h1>StudyAI Dashboard</h1>

            <h2>Welcome, {user?.name || user?.email}!</h2>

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
                        key={item}
                        onClick={() => setFilter(item)}
                        style={{
                            margin: "5px",
                            fontWeight: filter === item ? "bold" : "normal",
                        }}
                    >
                        {item}
                    </button>
                ))}
            </div>

            {loading && <LoadingSpinner />}

            {error && (
                <ErrorMessage
                    message={error}
                    onRetry={refetch}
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