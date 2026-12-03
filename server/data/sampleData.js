const student = {
    id : 1,
    name : "Alice",
    email : "alice@example.com",

    enrolledSubjects : ["JavaScript", "React", "Node.js"],

    createdAt : new Date("2026-12-02"),
};
//2

const task = [
    {
        id : 101,
        title : "Complete JavaScript Assignment",
        subject : "JavaScript",
        status : "completed",
        priority : "High",
        dueDate : new Date("2026-12-10"),
    },
    {
        id : 102,
        title : "Prepare React Project",
        subject : "React",
        status : "pending",
        priority : "Medium",
        dueDate : new Date("2026-12-15"),
    },
    {
        id : 103,
        title : "Node.js API Development",
        subject : "Node.js",
        status : "completed",
        priority : "High",
        dueDate : new Date("2026-12-20"),
    },
    {
        id : 104,
        title : "Database Design",
        subject : "Database",  
        status : "inprogress",
        priority : "Low",
        dueDate : new Date("2026-12-25"),
    },
    {
        id : 105,
        title : "Frontend Styling",
        subject : "CSS",
        status : "inprogress",
        priority : "Medium",
        dueDate : new Date("2026-12-30"),
    }
];

//3
function getTasksByStatus(tasks,status){
    const filteredTasks = tasks.filter(task => task.status === status);
    return filteredTasks;
};

//4

function getStudentsSummary(student, tasks){
    const totalTasks = tasks.length;
    const pendingTasks = tasks.filter((task) => task.status === "pending").length;
    const completedTasks = tasks.filter((task) => task.status == "completed").length;
    const inProgressTasks = tasks.filter((task) => task.status == "inprogress").length;


const summary =  `
    Student: ${student.name} (${student.email})
    Enrolled in  : ${student.enrolledSubjects.join(", ")}
    Total Tasks: ${totalTasks} | pending: ${pendingTasks} | completed: ${completedTasks} | in progress: ${inProgressTasks}
    `
    
return summary;

}

//5

function getOverdueTasks(tasks){
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdueTasks = tasks.filter((task) => {
        return task.dueDate < today && task.status !== "completed";
    });
    return overdueTasks;
}

//6

console.log(getTasksByStatus(task, "completed"));
console.log(getTasksByStatus(task, "pending"));
console.log(getStudentsSummary(student, task));
console.log(getOverdueTasks(task));


module.exports = {
    student,
    task,
    getTasksByStatus,
    getStudentsSummary,
    getOverdueTasks
};