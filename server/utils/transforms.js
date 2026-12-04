
// 1. Transform a single task
const transformTask = (task = {}) => {

    const {
        id,
        title,
        subject,
        status,
        priority,
        dueDate
    } = task;

    return {
        id,
        title,
        subject: subject ?? "Unknown",
        status: status ?? "pending",
        priority: priority ?? "Medium",
        dueDate: dueDate?.toISOString?.() ?? null
    };
};


// 2. Transform multiple tasks
const transformTasks = (tasks = []) => {

    return tasks
        .filter(task => task?.id !== undefined)
        .map(task => transformTask(task));
};


// 3. Transform student information
const transformStudent = ({
    student = {},
    tasks = []
} = {}) => {

    const {
        id,
        name,
        email,
        enrolledSubjects = []
    } = student;

    return {
        id,
        name,
        email,
        enrolledSubjects: [...enrolledSubjects],
        totalTasks: tasks.length,

        completedTasks: tasks.filter(
            task => task.status === "completed"
        ).length,

        pendingTasks: tasks.filter(
            task => task.status === "pending"
        ).length
    };
};


// 4. Transform task statistics
const transformStats = (stats = {}) => {

    const {
        totalTasks = 0,
        byStatus = {},
        byPriority = {},
        averageCompletionRate = 0,
        mostActiveSubject = null
    } = stats;

    return {
        totalTasks,
        byStatus: { ...byStatus },
        byPriority: { ...byPriority },
        averageCompletionRate: Number(averageCompletionRate),
        mostActiveSubject
    };
};


module.exports = {
    transformTask,
    transformTasks,
    transformStudent,
    transformStats
};
