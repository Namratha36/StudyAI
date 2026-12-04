
const sampleData = require("./sampleData");
const { createDatabase } = require("./database");

const db = createDatabase(sampleData);

console.log("----- INITIAL TASKS -----");
console.log(db.getAllTasks());

console.log("----- ADD TASK -----");

const addedTask = db.addTask({
    title: "Learn Arrays",
    subject: "JavaScript",
    priority: "High"
});

console.log(addedTask);

console.log("----- GET TASK -----");
console.log(db.getTask(addedTask.id));

console.log("----- UPDATE TASK -----");
console.log(
    db.updateTask(addedTask.id, {
        status: "completed"
    })
);

console.log("----- FILTER TASKS -----");
console.log(
    db.getAllTasks({
        status: "pending",
        sortBy: "priority"
    })
);

console.log("----- DELETE TASK -----");
console.log(db.deleteTask(addedTask.id));

console.log("----- VERIFY DELETION -----");
console.log(db.getTask(addedTask.id));
