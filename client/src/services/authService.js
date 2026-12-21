import { apiClient } from "./api";

const USER_KEY = "studyai-user";
const TOKEN_KEY = "token";

function saveSession(data) {
    if (!data.token || !data.user) {
        throw new Error("Invalid authentication response");
    }

    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));

    return data.user;
}

export async function registerUser(name, email, password) {
    const data = await apiClient("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password })
    });

    return saveSession(data);
}

export async function loginUser(email, password) {
    const data = await apiClient("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
    });

    return saveSession(data);
}

export function logoutUser() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

export function getCurrentUser() {
    const storedUser = localStorage.getItem(USER_KEY);
    return storedUser ? JSON.parse(storedUser) : null;
}