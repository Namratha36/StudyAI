
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTasks } from "../context/useTasks";

function TaskDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const { tasks, updateTask, deleteTask } = useTasks();

    const task = tasks.find(
        (item) => String(item._id) === id
    );

    if (!task) {
        return (
            <div>
                <h2>Task Not Found</h2>
                <Link to="/dashboard">Back to Dashboard</Link>
            </div>
        );
    }

    async function handleComplete() {
        try {
            await updateTask(task._id, {
                status: "completed",
            });
        } catch (error) {
            console.error("Failed to update task:", error);
        }
    }

    async function handleDelete() {
        try {
            await deleteTask(task._id);
            navigate("/dashboard");
        } catch (error) {
            console.error("Failed to delete task:", error);
        }
    }

    return (
        <div className="container">
            <h1>Task Details</h1>

            <h2>{task.title}</h2>

            <p>Subject: {task.subject}</p>
            <p>Priority: {task.priority}</p>
            <p>Status: {task.status}</p>

            <button
                onClick={handleComplete}
                disabled={task.status === "completed"}
            >
                Mark as Completed
            </button>

            <button onClick={handleDelete}>
                Delete Task
            </button>

            <br /><br />

            <Link to="/dashboard">Back to Dashboard</Link>
        </div>
    );
}

export default TaskDetail;
