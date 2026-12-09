import { createContext, useState } from "react";
import useLocalStorage from "../hooks/useLocalStorage";

export const TaskContext = createContext(null);

export function TaskProvider({ children }) {
    const [tasks, setTasks] = useLocalStorage("studyai-tasks", []);
    const [filter, setFilter] = useState("All");

    function addTask(newTask) {
        setTasks((previousTasks) => [
            ...previousTasks,
            newTask,
        ]);
    }

    function updateTask(taskId, updatedFields) {
        setTasks((previousTasks) =>
            previousTasks.map((task) =>
                task.id === taskId
                    ? { ...task, ...updatedFields }
                    : task
            )
        );
    }

    function deleteTask(taskId) {
        setTasks((previousTasks) =>
            previousTasks.filter((task) => task.id !== taskId)
        );
    }

    const filteredTasks =
        filter === "All"
            ? tasks
            : tasks.filter((task) => task.status === filter);

    return (
        <TaskContext.Provider
            value={{
                tasks,
                filteredTasks,
                addTask,
                updateTask,
                deleteTask,
                filter,
                setFilter,
            }}
        >
            {children}
        </TaskContext.Provider>
    );
}