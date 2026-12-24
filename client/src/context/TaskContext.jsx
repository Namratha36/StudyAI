
import { useState, useCallback } from "react";
import TaskContext from "./TaskContext";

import {
    getTasks as getTasksService,
    createTask as createTaskService,
    updateTask as updateTaskService,
    deleteTask as deleteTaskService,
} from "../services/taskService";

export function TaskProvider({ children }) {
    const [tasks, setTasks] = useState([]);
    const [filter, setFilter] = useState("All");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Fetch tasks from the backend
    const fetchTasks = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const fetchedTasks = await getTasksService();

            setTasks(fetchedTasks);
        } catch (error) {
            setError(error.message || "Failed to fetch tasks");
        } finally {
            setLoading(false);
        }
    }, []);

    // Create a task
    const addTask = async (newTask) => {
        const savedTask = await createTaskService(newTask);

        setTasks((previousTasks) => [
            ...previousTasks,
            savedTask,
        ]);

        return savedTask;
    };

    // Replace tasks after fetching
    const replaceTasks = useCallback((updatedTasks) => {
        setTasks(updatedTasks);
    }, []);

    // Update a task
    const updateTask = async (taskId, updatedFields) => {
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
    };

    // Delete a task
    const deleteTask = async (taskId) => {
        await deleteTaskService(taskId);

        setTasks((previousTasks) =>
            previousTasks.filter(
                (task) => String(task._id) !== String(taskId)
            )
        );
    };

    // Filter tasks by status
    const filteredTasks =
        filter === "All"
            ? tasks
            : tasks.filter(
                (task) => task.status === filter
            );

    return (
        <TaskContext.Provider
            value={{
                tasks,
                filteredTasks,
                addTask,
                updateTask,
                deleteTask,
                replaceTasks,
                fetchTasks,
                filter,
                setFilter,
                loading,
                error,
            }}
        >
            {children}
        </TaskContext.Provider>
    );
}
