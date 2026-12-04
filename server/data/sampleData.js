
const student = Object.freeze({
    id: 1,
    name: "Alice",
    email: "alice@example.com",

    enrolledSubjects: Object.freeze([
        "JavaScript",
        "React",
        "Node.js"
    ]),

    createdAt: new Date("2026-12-02"),
});

const task = Object.freeze([
    Object.freeze({
        id: 101,
        title: "Complete JavaScript Assignment",
        subject: "JavaScript",
        status: "completed",
        priority: "High",
        dueDate: new Date("2026-12-10"),
    }),

    Object.freeze({
        id: 102,
        title: "Prepare React Project",
        subject: "React",
        status: "pending",
        priority: "Medium",
        dueDate: new Date("2026-12-15"),
    }),

    Object.freeze({
        id: 103,
        title: "Node.js API Development",
        subject: "Node.js",
        status: "completed",
        priority: "High",
        dueDate: new Date("2026-12-20"),
    }),

    Object.freeze({
        id: 104,
        title: "Database Design",
        subject: "Database",
        status: "inprogress",
        priority: "Low",
        dueDate: new Date("2026-12-25"),
    }),

    Object.freeze({
        id: 105,
        title: "Frontend Styling",
        subject: "CSS",
        status: "inprogress",
        priority: "Medium",
        dueDate: new Date("2026-12-30"),
    }),
]);

const subjects = Object.freeze([
    "JavaScript",
    "React",
    "Node.js",
    "Database",
    "CSS"
]);

// Get tasks by status
const getTasksByStatus = (tasks, status) => {
    return tasks.filter(task => task.status === status);
};

// Get student summary
const getStudentsSummary = (student, tasks) => {
    const totalTasks = tasks.length;

    const pendingTasks = tasks.filter(
        task => task.status === "pending"
    ).length;

    const completedTasks = tasks.filter(
        task => task.status === "completed"
    ).length;

    const inProgressTasks = tasks.filter(
        task => task.status === "inprogress"
    ).length;

    return `
Student: ${student.name} (${student.email})
Enrolled in: ${student.enrolledSubjects.join(", ")}
Total Tasks: ${totalTasks}
Pending: ${pendingTasks}
Completed: ${completedTasks}
In Progress: ${inProgressTasks}
`;
};

// Get overdue tasks
const getOverdueTasks = (tasks) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return tasks.filter(task =>
        task.dueDate < today &&
        task.status !== "completed"
    );
};

// Export sample data and helper functions
module.exports = {
    student,
    task,
    subjects,
    getTasksByStatus,
    getStudentsSummary,
    getOverdueTasks
};
