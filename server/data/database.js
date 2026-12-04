
const createDatabase = (sampleData = {}) => {

    // Destructure the initial data
    const {
        student = {},
        task = [],
        subjects = []
    } = sampleData;

    // Private database collections
    let tasks = [...task];
    const students = [student];
    const subjectList = [...subjects];

    // Generate unique task IDs
    let idCounter = 1;

    const generateTaskId = () => {
        let newId;

        do {
            newId = `task-${String(idCounter).padStart(3, "0")}`;
            idCounter++;
        } while (tasks.some(task => task.id === newId));

        return newId;
    };

    // 1. Add a task
    const addTask = ({
        title,
        subject,
        priority = "Medium",
        status = "pending",
        dueDate = null
    } = {}) => {

        if (!title || !subject) {
            throw new Error("Task title and subject are required");
        }

        const newTask = {
            id: generateTaskId(),
            title,
            subject,
            priority,
            status,
            dueDate
        };

        tasks = [...tasks, newTask];

        return { ...newTask };
    };

    // 2. Get a task by ID
    const getTask = (id) => {

        const foundTask = tasks.find(task => task.id === id);

        return foundTask ? { ...foundTask } : null;
    };

    // 3. Update a task
    const updateTask = (id, updates = {}) => {

        const existingTask = tasks.find(task => task.id === id);

        if (!existingTask) {
            return null;
        }

        const updatedTask = {
            ...existingTask,
            ...updates,
            id: existingTask.id
        };

        tasks = tasks.map(task =>
            task.id === id ? updatedTask : task
        );

        return { ...updatedTask };
    };

    // 4. Delete a task
    const deleteTask = (id) => {

        const taskExists = tasks.some(task => task.id === id);

        if (!taskExists) {
            return false;
        }

        tasks = tasks.filter(task => task.id !== id);

        return true;
    };

    // 5. Get all tasks with filters, sorting and limit
    const getAllTasks = ({
        status,
        priority,
        subject,
        sortBy,
        order = "asc",
        limit
    } = {}) => {

        let result = [...tasks];

        // Filter tasks
        result = result.filter(task =>
            (!status || task.status === status) &&
            (!priority || task.priority.toLowerCase() === priority.toLowerCase()) &&
            (!subject || task.subject === subject)
        );

        // Sort tasks
        if (sortBy) {
            const priorityOrder = {
                high: 1,
                medium: 2,
                low: 3
            };

            result = [...result].sort((a, b) => {

                let valueA = a[sortBy];
                let valueB = b[sortBy];

                if (sortBy === "priority") {
                    valueA = priorityOrder[valueA?.toLowerCase()] ?? 99;
                    valueB = priorityOrder[valueB?.toLowerCase()] ?? 99;
                }

                if (valueA instanceof Date) {
                    valueA = valueA.getTime();
                }

                if (valueB instanceof Date) {
                    valueB = valueB.getTime();
                }

                if (typeof valueA === "string") {
                    valueA = valueA.toLowerCase();
                    valueB = valueB.toLowerCase();
                }

                if (valueA < valueB) return order === "desc" ? 1 : -1;
                if (valueA > valueB) return order === "desc" ? -1 : 1;

                return 0;
            });
        }

        // Apply limit
        if (limit !== undefined) {
            result = result.slice(0, Math.max(0, limit));
        }

        return result.map(task => ({ ...task }));
    };

    // Get task statistics
    const getStats = () => {
        const stats = tasks.reduce((acc, task) => {
            acc.byStatus[task.status] =
                (acc.byStatus[task.status] || 0) + 1;

            const priority = task.priority?.toLowerCase() || "unknown";
            acc.byPriority[priority] =
                (acc.byPriority[priority] || 0) + 1;

            const subject = task.subject || "Unknown";
            acc.bySubject[subject] =
                (acc.bySubject[subject] || 0) + 1;

            return acc;
        }, {
            totalTasks: 0,
            byStatus: {},
            byPriority: {},
            bySubject: {}
        });

        stats.totalTasks = tasks.length;
        stats.averageCompletionRate = tasks.length === 0
            ? 0
            : Number(
                (((stats.byStatus.completed || 0) / tasks.length) * 100).toFixed(2)
            );
        stats.mostActiveSubject =
            Object.entries(stats.bySubject)
                .sort((a, b) => b[1] - a[1])[0]?.[0] || null;

        return stats;
    };

    // Return database methods
    return {
        addTask,
        getTask,
        updateTask,
        deleteTask,
        getAllTasks,
        getStats
    };
};

module.exports = { createDatabase };
