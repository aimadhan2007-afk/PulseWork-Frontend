import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Trash2, ArrowUpDown, Pencil } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import { formatDate, isOverdue } from "../utils/format";
import PageHeader from "../components/PageHeader";
import { StatusBadge, PriorityBadge } from "../components/Badges";
import Loader from "../components/Loader";
import Alert from "../components/Alert";

export default function TaskList() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const isAdmin = user.role === "admin";

  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    try {
      const res = await api.get("/tasks", { params: { search, status, sortBy, order } });
      setTasks(res.data.tasks);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, status, sortBy, order]);

  // Wait 300ms after typing stops, so we do not call the API on every key press
  useEffect(() => {
    const timer = setTimeout(loadTasks, 300);
    return () => clearTimeout(timer);
  }, [loadTasks]);

  // Refresh when somebody changes a task
  useEffect(() => {
    if (!socket) return;
    socket.on("task:changed", loadTasks);
    return () => socket.off("task:changed", loadTasks);
  }, [socket, loadTasks]);

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      setTasks((current) => current.filter((t) => t._id !== task._id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader title="Tasks" subtitle={isAdmin ? "All tasks in the workspace" : "Tasks you created or that are assigned to you"}>
        <Link to="/tasks/new" className="btn-primary">New task</Link>
      </PageHeader>

      {/* Search, filter and sort */}
      <div className="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search by title"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select className="input" value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort by">
          <option value="createdAt">Sort: Newest</option>
          <option value="dueDate">Sort: Due date</option>
          <option value="priority">Sort: Priority</option>
        </select>
        <button className="btn-secondary" onClick={() => setOrder(order === "asc" ? "desc" : "asc")}>
          <ArrowUpDown size={16} />
          {order === "asc" ? "Ascending" : "Descending"}
        </button>
      </div>

      <Alert message={error} />

      {loading ? (
        <Loader />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="th">Title</th>
                <th className="th">Status</th>
                <th className="th">Priority</th>
                <th className="th">Due date</th>
                <th className="th">Assigned to</th>
                <th className="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {tasks.length === 0 && (
                <tr>
                  <td colSpan={6} className="td py-10 text-center text-slate-500">No tasks found.</td>
                </tr>
              )}
              {tasks.map((task) => (
                <tr key={task._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="td">
                    <Link to={`/tasks/${task._id}`} className="font-medium hover:text-indigo-600">{task.title}</Link>
                  </td>
                  <td className="td"><StatusBadge status={task.status} /></td>
                  <td className="td"><PriorityBadge priority={task.priority} /></td>
                  <td className={`td ${isOverdue(task) ? "font-medium text-red-600" : ""}`}>{formatDate(task.dueDate)}</td>
                  <td className="td">{task.assignedTo?.name || <span className="text-slate-400">Unassigned</span>}</td>
                  <td className="td">
                    <div className="flex justify-end gap-1">
                      <button
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        onClick={() => navigate(`/tasks/${task._id}/edit`)}
                        aria-label="Edit task"
                      >
                        <Pencil size={16} />
                      </button>
                      {isAdmin && (
                        <button
                          className="rounded p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                          onClick={() => handleDelete(task)}
                          aria-label="Delete task"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
