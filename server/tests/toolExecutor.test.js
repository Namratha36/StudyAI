
const test = require("node:test");
const assert = require("node:assert/strict");

const Task = require("../models/Task");
const Subject = require("../models/Subject");
const { executeTool } = require("../services/toolExecutor");

// Mock database methods so tests don't need a MongoDB connection.
const originalTask = {
    create: Task.create,
    findOneAndUpdate: Task.findOneAndUpdate,
    countDocuments: Task.countDocuments,
    find: Task.find
};

const originalSubject = {
    findOne: Subject.findOne,
    create: Subject.create
};

test("createTask creates a task", async () => {
    Subject.findOne = async () => null;
    Subject.create = async (data) => ({
        _id: "subject123",
        name: data.name
    });

    Task.create = async (data) => ({
        _id: "task123",
        ...data
    });

    const result = await executeTool(
        "createTask",
        {
            title: "Study JavaScript",
            subject: "Programming",
            priority: "High"
        },
        "user123"
    );

    assert.equal(result.message, "Task created successfully.");
    assert.equal(result.task.title, "Study JavaScript");
    assert.equal(result.task.subject, "Programming");
    assert.equal(result.task.priority, "High");
});

test("updateTaskStatus updates a task", async () => {
    Task.findOneAndUpdate = async (filter, update) => ({
        _id: "task123",
        title: "Study JavaScript",
        status: update.status
    });

    const result = await executeTool(
        "updateTaskStatus",
        {
            title: "Study JavaScript",
            status: "completed"
        },
        "user123"
    );

    assert.equal(
        result.message,
        "Task status updated successfully."
    );
    assert.equal(result.task.status, "completed");
});

test("getTaskStats returns task counts", async () => {
    Task.countDocuments = async (filter) => {
        if (filter.status === "pending") return 3;
        if (filter.status === "completed") return 2;
        if (filter.status === "in-progress") return 1;
        return 6;
    };

    const result = await executeTool(
        "getTaskStats",
        {},
        "user123"
    );

    assert.deepEqual(result, {
        total: 6,
        pending: 3,
        completed: 2,
        inProgress: 1
    });
});

test("searchTasks returns matching tasks", async () => {
    Task.find = () => ({
        populate() {
            return this;
        },
        sort() {
            return this;
        },
        limit: async () => [
            {
                _id: "task123",
                title: "Study React",
                subject: "Programming"
            }
        ]
    });

    const result = await executeTool(
        "searchTasks",
        { query: "React" },
        "user123"
    );

    assert.equal(result.count, 1);
    assert.equal(result.tasks[0].title, "Study React");
});

test("rejects invalid tool arguments", async () => {
    await assert.rejects(
        executeTool(
            "createTask",
            { title: "" },
            "user123"
        ),
        { name: "ZodError" }
    );
});

test("rejects requests without an authenticated user", async () => {
    await assert.rejects(
        executeTool(
            "getTaskStats",
            {},
            null
        ),
        /Authenticated user is required/
    );
});

// Restore original database methods after the tests.
test.after(() => {
    Object.assign(Task, originalTask);
    Object.assign(Subject, originalSubject);
});
