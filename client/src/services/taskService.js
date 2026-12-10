
const STORAGE_KEY = "studyai-tasks";

// Simulate a small API delay
const delay = (ms = 500) =>
    new Promise((resolve) => setTimeout(resolve, ms));

// Read tasks from localStorage
function readTasks() {
    try {
        const storedTasks = localStorage.getItem(STORAGE_KEY);
        return storedTasks ? JSON.parse(storedTasks) : [];
    } catch {
        throw new Error("Unable to read tasks from storage.");
    }
}

// Save tasks to localStorage
function saveTasks(tasks) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Get all tasks
export async function getTasks() {
    await delay();
    return readTasks();
}

// Create a new task
export async function createTask(taskData) {
    await delay();

    const tasks = readTasks();

    const newTask = {
        id: Date.now(),
        ...taskData,
    };

    const updatedTasks = [...tasks, newTask];
    saveTasks(updatedTasks);

    return newTask;
}

// Update an existing task
export async function updateTask(id, updatedFields) {
    await delay();

    const tasks = readTasks();

    const updatedTasks = tasks.map((task) =>
        String(task.id) === String(id)
            ? { ...task, ...updatedFields }
            : task
    );

    saveTasks(updatedTasks);

    return updatedTasks.find(
        (task) => String(task.id) === String(id)
    );
}

// Delete a task
export async function deleteTask(id) {
    await delay();

    const tasks = readTasks();

    const updatedTasks = tasks.filter(
        (task) => String(task.id) !== String(id)
    );

    saveTasks(updatedTasks);

    return { success: true };
}
