
import TaskCard from "./TaskCard";

function TaskList({ tasks }) {
    return (
        <div className="task-list">
            {tasks.length === 0 ? (
                <p>No tasks available. Add your first task!</p>
            ) : (
                tasks.map((task) => (
                    <TaskCard key={task._id} task={task} />
                ))
            )}
        </div>
    );
}

export default TaskList;
