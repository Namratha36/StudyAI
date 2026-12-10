const USER_KEY = "studyai-user";
const TOKEN_KEY = "token";

// Simulate API delay
const delay = (ms = 500) =>
    new Promise((resolve) => setTimeout(resolve, ms));

// Register a user
export async function registerUser(name, email, password) {
    await delay();

    if (!name.trim() || !email.trim() || !password.trim()) {
        throw new Error("All fields are required.");
    }

    const user = { name, email };

    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, "mock-studyai-token");

    return user;
}

// Login a user
export async function loginUser(email, password) {
    await delay();

    if (!email.trim() || !password.trim()) {
        throw new Error("Email and password are required.");
    }

    const user = {
        name: email.split("@")[0],
        email,
    };

    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, "mock-studyai-token");

    return user;
}

// Logout a user
export async function logoutUser() {
    await delay();

    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);

    return { success: true };
}

// Get the currently logged-in user
export async function getCurrentUser() {
    await delay();

    const storedUser = localStorage.getItem(USER_KEY);

    return storedUser ? JSON.parse(storedUser) : null;
}
