
import { useState } from "react";

function EditTaskForm({ task, onUpdateTask, onCancel }) {
    const [title, setTitle] = useState(task.title);
    const [subject, setSubject] = useState(task.subject);
    const [priority, setPriority] = useState(task.priority);
    const [errors, setErrors] = useState({});

    const handleSubmit = (event) => {
        event.preventDefault();

        const newErrors = {};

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

        const updatedTask = {
            ...task,
            title: title.trim(),
            subject: subject.trim(),
            priority
        };

        onUpdateTask(updatedTask);
    };

    return (
        <section className="edit-task-form">
            <h2>Edit Task</h2>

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

                <button type="submit">Save Changes</button>
                <button type="button" onClick={onCancel}>
                    Cancel
                </button>
            </form>
        </section>
    );
}

export default EditTaskForm;
