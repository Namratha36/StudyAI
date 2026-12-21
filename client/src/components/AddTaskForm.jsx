
import { useState } from "react";

function AddTaskForm({ onAddTask }) {
    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("");
    const [priority, setPriority] = useState("medium");
    const [errors, setErrors] = useState({});
    const [dueDate, setDueDate] = useState("");

const handleSubmit = async (event) => {
    event.preventDefault();

    const newErrors = {};
    if (!dueDate) {
    newErrors.dueDate = "Due date is required";
}

    if (!title.trim()) {
        newErrors.title = "Task title is required";
    } else if (title.trim().length > 100) {
        newErrors.title = "Title cannot exceed 100 characters";
    }

    if (!subject.trim()) {
        newErrors.subject = "Subject is required";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
        return;
    }

    const newTask = {
        title: title.trim(),
        subject: subject.trim(),
        priority,
        dueDate,
        status: "Pending",
    };

    try {
        await onAddTask(newTask);

        setTitle("");
        setSubject("");
        setPriority("medium");
        setErrors({});
    } catch (error) {
        setErrors((previous) => ({
            ...previous,
            submit: error.message || "Failed to create task",
        }));
    }
};


    return (
        <section className="add-task-form" id="add-task">
            <h2>Add a New Task</h2>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <input
                        type="text"
                        placeholder="Enter task title"
                        value={title}
                        maxLength={101}
                        onChange={(event) => {
                            setTitle(event.target.value);
                            setErrors((previous) => ({
                                ...previous,
                                title: ""
                            }));
                        }}
                    />
                    {errors.title && (
                        <p className="error-message">{errors.title}</p>
                    )}
                    <small>{title.length}/100 characters</small>
                </div>

                <div className="form-group">
                    <input
                        type="text"
                        placeholder="Enter subject"
                        value={subject}
                        onChange={(event) => {
                            setSubject(event.target.value);
                            setErrors((previous) => ({
                                ...previous,
                                subject: ""
                            }));
                        }}
                    />
                    {errors.subject && (
                        <p className="error-message">{errors.subject}</p>
                    )}
                </div>

<div className="form-group">
    <input
        type="date"
        value={dueDate}
        onChange={(event) => {
            setDueDate(event.target.value);
            setErrors((previous) => ({
                ...previous,
                dueDate: "",
            }));
        }}
    />

    {errors.dueDate && (
        <p className="error-message">{errors.dueDate}</p>
    )}
</div>

                <button type="submit">Add Task</button>
            </form>
        </section>
    );
}

export default AddTaskForm;
