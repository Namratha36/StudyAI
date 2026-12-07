
import { useState } from "react";

import Header from "./components/Header";
import TaskCard from "./components/TaskCard";
import TaskList from "./components/TaskList";
import AddTaskForm from "./components/AddTaskForm";

import "./App.css";

function App() {
    // Manage tasks using useState
    const [tasks, setTasks] = useState([]);

    // Add a new task
    const addTask = (newTask) => {
        setTasks((previousTasks) => [
            ...previousTasks,
            newTask
        ]);
    };

    return (
        <div className="app">
            <Header />

            <main className="container">
                <div className="welcome-section">
                    <h2>Welcome to StudyAI!</h2>
                    <p>Organize your studies and manage your tasks.</p>
                </div>

                <AddTaskForm onAddTask={addTask} />

                <div className="task-count">
                    Total Tasks: {tasks.length}
                </div>

                <TaskList tasks={tasks} />
            </main>
        </div>
    );
}

export default App;
