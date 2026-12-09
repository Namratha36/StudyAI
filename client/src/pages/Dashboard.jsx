
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useTasks } from "../context/useTasks";

import AddTaskForm from "../components/AddTaskForm";
import TaskList from "../components/TaskList";

function Dashboard() {
  const { user, logout } = useAuth();

  const {
    tasks,
    filteredTasks,
    addTask,
    filter,
    setFilter,
  } = useTasks();

  const navigate = useNavigate();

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

      <p>Total Tasks: {tasks.length}</p>

      <button onClick={handleLogout}>
        Logout
      </button>

      <hr />

      <h2>Add a New Task</h2>

      <AddTaskForm onAddTask={addTask} />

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

      <TaskList tasks={filteredTasks} />

    </div>
  );
}

export default Dashboard;
