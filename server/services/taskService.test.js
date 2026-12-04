
const service = require("./taskService");

const runTests = async () => {
    try {
        // Test 1: Get task by ID
        console.log("\n===== TEST 1: GET TASK =====");

        const task = await service.getTaskById(101);
        console.log("Retrieved task:", task);

        // Test 2: Create task
        console.log("\n===== TEST 2: CREATE TASK =====");

        const newTask = await service.createTask({
            title: "Learn JavaScript Promises",
            subject: "JavaScript",
            priority: "high"
        });

        console.log("Created task:", newTask);

        // Test 3: Get dashboard data
        console.log("\n===== TEST 3: DASHBOARD DATA =====");

        const startTime = Date.now();

        const dashboard = await service.getDashboardData(1);

        const endTime = Date.now();

        console.log("Student:", dashboard.student);
        console.log("Tasks:", dashboard.tasks);
        console.log("Statistics:", dashboard.stats);
        console.log("Dashboard loading time:", endTime - startTime, "ms");

        // Test 4: Invalid task data
        console.log("\n===== TEST 4: INVALID TASK =====");

        try {
            await service.createTask({
                title: "",
                subject: "JavaScript"
            });
        } catch (error) {
            console.log("Expected error:", error.message);
        }

        // Test 5: Task not found
        console.log("\n===== TEST 5: TASK NOT FOUND =====");

        try {
            await service.getTaskById(999);
        } catch (error) {
            console.log("Expected error:", error.message);
        }

        // Test 6: Student not found
        console.log("\n===== TEST 6: STUDENT NOT FOUND =====");

        try {
            await service.getDashboardData(999);
        } catch (error) {
            console.log("Expected error:", error.message);
        }

        // Test 7: Timeout
        console.log("\n===== TEST 7: TIMEOUT =====");

        try {
            const slowOperation = new Promise(resolve => {
                setTimeout(() => resolve("Completed"), 1000);
            });

            const result = await service.fetchWithTimeout(
                slowOperation,
                300
            );

            console.log(result);

        } catch (error) {
            console.log("Expected error:", error.message);
        }

        console.log("\n===== ALL TESTS FINISHED =====");

    } catch (error) {
        console.log("Unexpected error:", error.message);
    }
};

runTests();
