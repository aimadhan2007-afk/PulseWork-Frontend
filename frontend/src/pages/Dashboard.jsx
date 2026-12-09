import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ListTodo, Clock, Loader as InProgressIcon, CheckCircle2 } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import { formatDate, isOverdue } from "../utils/format";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { StatusBadge, PriorityBadge } from "../components/Badges";
import ActivityFeed from "../components/ActivityFeed";
import Loader from "../components/Loader";
import Alert from "../components/Alert";

// A small list of tasks (used twice: recently created and recently updated)
function TaskMiniList({ title, tasks }) {
  return (
    <div className="card">
      <h2 className="border-b border-slate-100 px-4 py-3 font-semibold dark:border-slate-800">{title}</h2>
      {tasks.length === 0 ? (
        <p className="p-4 text-sm text-slate-500">No tasks yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {tasks.map((task) => (
            <li key={task._id} className="px-4 py-3">
              <Link to={`/tasks/${task._id}`} className="text-sm font-medium hover:text-indigo-600">
                {task.title}
              </Link>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
                <span className={`text-xs ${isOverdue(task) ? "font-medium text-red-600" : "text-slate-500"}`}>
                  Due: {formatDate(task.dueDate)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [data, setData] = useState(null);
  const [activities, setActivities] = useState([]);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      const [dashboardRes, activityRes] = await Promise.all([api.get("/dashboard"), api.get("/activity")]);
      setData(dashboardRes.data);
      setActivities(activityRes.data.activities);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Live updates: new activity entries and task changes
  useEffect(() => {
    if (!socket) return;
    const onActivity = () => loadDashboard();
    socket.on("activity:new", onActivity);
    socket.on("task:changed", onActivity);
    return () => {
      socket.off("activity:new", onActivity);
      socket.off("task:changed", onActivity);
    };
  }, [socket, loadDashboard]);

  if (error) return <Alert message={error} />;
  if (!data) return <Loader />;

  const { stats } = data;

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user.name.split(" ")[0]}`}
        subtitle={data.scope === "workspace" ? "Workspace overview (all tasks)" : "Your tasks (created by you or assigned to you)"}
      >
        <Link to="/tasks/new" className="btn-primary">New task</Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total tasks" value={stats.total} icon={ListTodo} />
        <StatCard label="Pending" value={stats.pending} icon={Clock} />
        <StatCard label="In progress" value={stats.inProgress} icon={InProgressIcon} />
        <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <TaskMiniList title="Recently created" tasks={data.recentlyCreated} />
        <TaskMiniList title="Recently updated" tasks={data.recentlyUpdated} />
      </div>

      <div className="card mt-6">
        <h2 className="border-b border-slate-100 px-4 py-3 font-semibold dark:border-slate-800">Activity feed</h2>
        <ActivityFeed activities={activities} />
      </div>
    </div>
  );
}
