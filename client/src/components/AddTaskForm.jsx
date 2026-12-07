
import { useState } from "react";

function AddTaskForm({ onAddTask }) {
    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("");
    const [priority, setPriority] = useState("medium");

    const handleSubmit = (event) => {
        event.preventDefault();

        if (!title.trim() || !subject.trim()) {
            return;
        }

        const newTask = {
            id: Date.now(),
            title: title.trim(),
            subject: subject.trim(),
            priority,
            status: "Pending"
        };

        onAddTask(newTask);

        // Clear form after submission
        setTitle("");
        setSubject("");
        setPriority("medium");
    };

    return (
        <section className="add-task-form" id="add-task">
            <h2>Add a New Task</h2>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Enter task title"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    required
                />

                <input
                    type="text"
                    placeholder="Enter subject"
                    value={subject}
                    onChange={(event) => setSubject(event.target.value)}
                    required
                />

                <select
                    value={priority}
                    onChange={(event) => setPriority(event.target.value)}
                >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>

                <button type="submit">Add Task</button>
            </form>
        </section>
    );
}

export default AddTaskForm;
