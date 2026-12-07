
import { apiClient } from "./api";

// Get all tasks
export const getTasks = async () => {
    return await apiClient("/tasks", {
        method: "GET"
    });
};

// Create a new task
export const createTask = async (data) => {
    return await apiClient("/tasks", {
        method: "POST",
        body: JSON.stringify(data)
    });
};

// Update an existing task
export const updateTask = async (id, data) => {
    return await apiClient(`/tasks/${id}`, {
        method: "PUT",
        body: JSON.stringify(data)
    });
};

// Delete a task
export const deleteTask = async (id) => {
    return await apiClient(`/tasks/${id}`, {
        method: "DELETE"
    });
};
