
import TaskCard from "./TaskCard";

function TaskList({ tasks }) {
    return (
        <section className="task-list" id="tasks">
            <h2>My Tasks</h2>

            {tasks.length === 0 ? (
                <p>No tasks available. Add your first task!</p>
            ) : (
                tasks.map((task) => (
                    <TaskCard
                        key={task.id}
                        task={task}
                    />
                ))
            )}
        </section>
    );
}

export default TaskList;
