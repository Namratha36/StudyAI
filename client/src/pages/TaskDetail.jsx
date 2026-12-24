
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTasks } from "../context/useTasks";
import EditTaskForm from "../components/EditTaskForm";
import LoadingSpinner from "../components/LoadingSpinner";

function TaskDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const {
        tasks,
        updateTask,
        deleteTask,
        fetchTasks,
        loading,
    } = useTasks();

    const [isEditing, setIsEditing] = useState(false);
    const [error, setError] = useState("");

    const task = tasks.find(
        (item) => String(item._id) === id
    );

    // Load tasks if the requested task isn't in context
    useEffect(() => {
        if (!task) {
            fetchTasks();
        }
    }, [task, fetchTasks]);

    async function handleUpdate(updatedFields) {
        try {
            setError("");

            await updateTask(task._id, updatedFields);

            setIsEditing(false);
        } catch (error) {
            setError(error.message || "Failed to update task");
            throw error;
        }
    }

    async function handleComplete() {
        try {
            setError("");

            await updateTask(task._id, {
                status: "completed",
            });
        } catch (error) {
            setError(error.message || "Failed to update task");
        }
    }

    async function handleDelete() {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        try {
            setError("");

            await deleteTask(task._id);

            navigate("/dashboard");
        } catch (error) {
            setError(error.message || "Failed to delete task");
        }
    }

    if (!task && loading) {
        return <LoadingSpinner />;
    }

    if (!task) {
        return (
            <div className="container">
                <h2>Task Not Found</h2>
                {error && (
                    <p className="error-message">{error}</p>
                )}
                <Link to="/dashboard">Back to Dashboard</Link>
            </div>
        );
    }

    return (
        <div className="container">
            <h1>Task Details</h1>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {isEditing ? (
                <EditTaskForm
                    task={task}
                    onUpdateTask={handleUpdate}
                    onCancel={() => setIsEditing(false)}
                />
            ) : (
                <>
                    <h2>{task.title}</h2>

                    <p>Subject: {task.subject}</p>
                    <p>Priority: {task.priority}</p>
                    <p>Status: {task.status}</p>
                    <p>
                        Due Date:{" "}
                        {task.dueDate
                            ? new Date(task.dueDate).toLocaleDateString()
                            : "Not set"}
                    </p>

                    <button onClick={() => setIsEditing(true)}>
                        Edit Task
                    </button>

                    <button
                        onClick={handleComplete}
                        disabled={task.status === "completed"}
                    >
                        Mark as Completed
                    </button>

                    <button onClick={handleDelete}>
                        Delete Task
                    </button>
                </>
            )}

            <br />
            <br />

            <Link to="/dashboard">Back to Dashboard</Link>
        </div>
    );
}

export default TaskDetail;
