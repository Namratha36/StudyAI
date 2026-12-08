
import { useState } from "react";

function AddTaskForm({ onAddTask }) {
    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("");
    const [priority, setPriority] = useState("medium");
    const [errors, setErrors] = useState({});

    const handleSubmit = (event) => {
        event.preventDefault();

        const newErrors = {};

        // Validate title
        if (!title.trim()) {
            newErrors.title = "Task title is required";
        } else if (title.trim().length > 100) {
            newErrors.title = "Title cannot exceed 100 characters";
        }

        // Validate subject
        if (!subject.trim()) {
            newErrors.subject = "Subject is required";
        }

        setErrors(newErrors);

        // Stop submission if validation fails
        if (Object.keys(newErrors).length > 0) {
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

        // Clear form after successful submission
        setTitle("");
        setSubject("");
        setPriority("medium");
        setErrors({});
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
                    <select
                        value={priority}
                        onChange={(event) => setPriority(event.target.value)}
                    >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>

                <button type="submit">Add Task</button>
            </form>
        </section>
    );
}

export default AddTaskForm;
