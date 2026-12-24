
import { apiClient } from "./api";

// Get all tasks
export async function getTasks(params = {}) {
    const query = new URLSearchParams(params).toString();

    const response = await apiClient(
        `/tasks${query ? `?${query}` : ""}`
    );

    return response.data;
}

// Get one task
export async function getTaskById(id) {
    const response = await apiClient(`/tasks/${id}`);

    return response.data;
}

// Create task
export async function createTask(taskData) {
    const response = await apiClient("/tasks", {
        method: "POST",
        body: JSON.stringify(taskData),
    });

    return response.data;
}

// Update task
export async function updateTask(id, updatedFields) {
    const response = await apiClient(`/tasks/${id}`, {
        method: "PUT",
        body: JSON.stringify(updatedFields),
    });

    return response.data;
}

// Delete task
export async function deleteTask(id) {
    return await apiClient(`/tasks/${id}`, {
        method: "DELETE",
    });
}
