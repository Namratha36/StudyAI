
import { useState, useCallback } from "react";
import TaskContext from "./TaskContext";
import useLocalStorage from "../hooks/useLocalStorage";

import {
    updateTask as updateTaskService,
    deleteTask as deleteTaskService,
} from "../services/taskService";

export function TaskProvider({ children }) {
    const [tasks, setTasks] = useLocalStorage("studyai-tasks", []);
    const [filter, setFilter] = useState("All");

    const addTask = useCallback((newTask) => {
        setTasks((previousTasks) => [
            ...previousTasks,
            newTask,
        ]);
    }, [setTasks]);

    const replaceTasks = useCallback((updatedTasks) => {
        setTasks(updatedTasks);
    }, [setTasks]);

    async function updateTask(taskId, updatedFields) {
        const updatedTask = await updateTaskService(
            taskId,
            updatedFields
        );

        setTasks((previousTasks) =>
            previousTasks.map((task) =>
                String(task._id) === String(taskId)
                    ? updatedTask
                    : task
            )
        );

        return updatedTask;
    }

    async function deleteTask(taskId) {
        await deleteTaskService(taskId);

        setTasks((previousTasks) =>
            previousTasks.filter(
                (task) => String(task._id) !== String(taskId)
            )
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
                replaceTasks,
                filter,
                setFilter,
            }}
        >
            {children}
        </TaskContext.Provider>
    );
}
