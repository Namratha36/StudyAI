
import { useState } from "react";

function EditTaskForm({ task, onUpdateTask, onCancel }) {
    const [title, setTitle] = useState(task.title || "");
    const [subject, setSubject] = useState(task.subject || "");
    const [priority, setPriority] = useState(
        (task.priority || "medium").toLowerCase()
    );
    const [status, setStatus] = useState(
        (task.status || "pending").toLowerCase()
    );
    const [dueDate, setDueDate] = useState(
        task.dueDate ? task.dueDate.slice(0, 10) : ""
    );
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (event) => {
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

        if (!dueDate) {
            newErrors.dueDate = "Due date is required";
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
            return;
        }

        try {
            setSaving(true);

            await onUpdateTask({
                title: title.trim(),
                subject: subject.trim(),
                priority,
                status,
                dueDate,
            });
        } catch (error) {
            setErrors((previous) => ({
                ...previous,
                submit: error.message || "Failed to update task",
            }));
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="edit-task-form">
            <h2>Edit Task</h2>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Task Title</label>
                    <input
                        type="text"
                        placeholder="Enter task title"
                        value={title}
                        maxLength={100}
                        onChange={(event) => {
                            setTitle(event.target.value);
                            setErrors((previous) => ({
                                ...previous,
                                title: "",
                            }));
                        }}
                    />
                    {errors.title && (
                        <p className="error-message">{errors.title}</p>
                    )}
                </div>

                <div className="form-group">
                    <label>Subject</label>
                    <input
                        type="text"
                        placeholder="Enter subject"
                        value={subject}
                        onChange={(event) => {
                            setSubject(event.target.value);
                            setErrors((previous) => ({
                                ...previous,
                                subject: "",
                            }));
                        }}
                    />
                    {errors.subject && (
                        <p className="error-message">{errors.subject}</p>
                    )}
                </div>

                <div className="form-group">
                    <label>Priority</label>
                    <select
                        value={priority}
                        onChange={(event) =>
                            setPriority(event.target.value)
                        }
                    >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Status</label>
                    <select
                        value={status}
                        onChange={(event) =>
                            setStatus(event.target.value)
                        }
                    >
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Due Date</label>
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
                        <p className="error-message">
                            {errors.dueDate}
                        </p>
                    )}
                </div>

                {errors.submit && (
                    <p className="error-message">{errors.submit}</p>
                )}

                <button type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                </button>

                <button type="button" onClick={onCancel}>
                    Cancel
                </button>
            </form>
        </section>
    );
}

export default EditTaskForm;
