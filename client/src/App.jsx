
import { useState, useEffect, useCallback } from "react";

import Header from "./components/Header";
import TaskList from "./components/TaskList";
import AddTaskForm from "./components/AddTaskForm";
import EditTaskForm from "./components/EditTaskForm";
import SearchBar from "./components/SearchBar";
import FilterTabs from "./components/FilterTabs";

import "./App.css";

function App() {
    const [tasks, setTasks] = useState([]);
    const [isLoaded, setIsLoaded] = useState(false);

    const [searchTerm, setSearchTerm] = useState("");
    const [activeFilter, setActiveFilter] = useState("All");
    const [editingTask, setEditingTask] = useState(null);

    // Load tasks from localStorage when the app starts
    useEffect(() => {
        try {
            const savedTasks = localStorage.getItem("studyai-tasks");

            if (savedTasks) {
                setTasks(JSON.parse(savedTasks));
            }
        } catch (error) {
            console.error("Error loading tasks:", error);
        }

        setIsLoaded(true);
    }, []);

    // Save tasks whenever they change
    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem("studyai-tasks", JSON.stringify(tasks));
        }
    }, [tasks, isLoaded]);

    // Add a new task
    const addTask = (newTask) => {
        setTasks((previousTasks) => [
            ...previousTasks,
            newTask
        ]);
    };

    // Update an existing task
    const updateTask = (updatedTask) => {
        setTasks((previousTasks) =>
            previousTasks.map((task) =>
                task.id === updatedTask.id ? updatedTask : task
            )
        );

        setEditingTask(null);
    };


    const updateTaskStatus = (updatedTask) => {
        setTasks((previousTasks) =>
            previousTasks.map((task) =>
                task.id === updatedTask.id ? updatedTask : task
            )
        );
    };

    // Stable callback for the debounced SearchBar
    const handleSearch = useCallback((value) => {
        setSearchTerm(value);
    }, []);

    // Filter tasks based on search text and selected status
    const filteredTasks = tasks.filter((task) => {
        const matchesSearch =
            task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            task.subject.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus =
            activeFilter === "All" || task.status === activeFilter;

        return matchesSearch && matchesStatus;
    });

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

                <SearchBar onSearch={handleSearch} />

                <FilterTabs
                    activeFilter={activeFilter}
                    onFilterChange={setActiveFilter}
                />

                {editingTask && (
                    <EditTaskForm
                        key={editingTask.id}
                        task={editingTask}
                        onUpdateTask={updateTask}
                        onCancel={() => setEditingTask(null)}
                    />
                )}

                <TaskList
                    tasks={filteredTasks}
                    onEditTask={setEditingTask}
                    onStatusChange={updateTaskStatus}
                />
            </main>
        </div>
    );
}

export default App;
