import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Sparkles, Paperclip, Pencil, Trash2, Calendar, User, Loader2 } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import { formatDate, formatDateTime, isImageUrl, isOverdue } from "../utils/format";
import PageHeader from "../components/PageHeader";
import { StatusBadge, PriorityBadge } from "../components/Badges";
import Loader from "../components/Loader";
import Alert from "../components/Alert";

export default function TaskDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user.role === "admin";

  const [task, setTask] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  // AI summary state
  const [summary, setSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState("");

  const loadTask = useCallback(async () => {
    try {
      const res = await api.get(`/tasks/${id}`);
      setTask(res.data.task);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [id]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  // Admins can reassign from this page
  useEffect(() => {
    if (!isAdmin) return;
    api.get("/users/directory").then((res) => setUsers(res.data.users)).catch(() => {});
  }, [isAdmin]);

  // Reload when this task is changed by someone else
  useEffect(() => {
    if (!socket) return;
    const onChanged = (data) => data.taskId === id && loadTask();
    socket.on("task:changed", onChanged);
    return () => socket.off("task:changed", onChanged);
  }, [socket, id, loadTask]);

  const changeStatus = async (e) => {
    setActionError("");
    try {
      const res = await api.put(`/tasks/${id}`, { status: e.target.value });
      setTask(res.data.task);
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const changeAssignee = async (e) => {
    setActionError("");
    try {
      const res = await api.put(`/tasks/${id}/assign`, { assignedTo: e.target.value || null });
      setTask(res.data.task);
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this task? This cannot be undone.")) return;
    try {
      await api.delete(`/tasks/${id}`);
      navigate("/tasks");
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const generateSummary = async () => {
    setSummaryLoading(true);
    setSummaryError("");
    setSummary("");
    try {
      // We only send the task id. The server loads the description itself and calls Gemini.
      const res = await api.post("/ai/summary", { taskId: id });
      setSummary(res.data.summary);
    } catch (err) {
      setSummaryError(getErrorMessage(err));
    } finally {
      setSummaryLoading(false);
    }
  };

  if (error) return <Alert message={error} />;
  if (!task) return <Loader />;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={task.title}>
        <Link to={`/tasks/${id}/edit`} className="btn-secondary">
          <Pencil size={16} /> Edit
        </Link>
        {isAdmin && (
          <button className="btn-danger" onClick={handleDelete}>
            <Trash2 size={16} /> Delete
          </button>
        )}
      </PageHeader>

      {location.state?.warning && <div className="mb-4"><Alert message={location.state.warning} /></div>}
      {actionError && <div className="mb-4"><Alert message={actionError} /></div>}

      <div className="card space-y-5 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          <span className={`flex items-center gap-1 text-sm ${isOverdue(task) ? "font-medium text-red-600" : "text-slate-500"}`}>
            <Calendar size={14} /> Due: {formatDate(task.dueDate)}
            {isOverdue(task) && " (overdue)"}
          </span>
        </div>

        <div>
          <h2 className="mb-1 text-sm font-semibold text-slate-500">Description</h2>
          {/* React escapes text automatically, so this is safe to show */}
          <p className="whitespace-pre-wrap text-sm">{task.description || "No description."}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="status">Status</label>
            <select id="status" className="input" value={task.status} onChange={changeStatus}>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="assignee">Assigned to</label>
            {isAdmin ? (
              <select id="assignee" className="input" value={task.assignedTo?._id || ""} onChange={changeAssignee}>
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>{u.name}</option>
                ))}
              </select>
            ) : (
              <p className="flex items-center gap-1 py-2 text-sm">
                <User size={14} /> {task.assignedTo?.name || "Unassigned"}
              </p>
            )}
          </div>
        </div>

        <div className="text-xs text-slate-500">
          Created by {task.createdBy?.name} on {formatDateTime(task.createdAt)} · Last updated {formatDateTime(task.updatedAt)}
        </div>

        {/* Attachment (the backend only returns this to authorized users) */}
        {task.attachment?.url && (
          <div>
            <h2 className="mb-2 text-sm font-semibold text-slate-500">Attachment</h2>
            {isImageUrl(task.attachment.url) && (
              <img
                src={task.attachment.url}
                alt={task.attachment.originalName}
                className="mb-2 max-h-64 rounded-lg border border-slate-200 dark:border-slate-700"
              />
            )}
            <a
              href={task.attachment.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline"
            >
              <Paperclip size={14} /> {task.attachment.originalName}
            </a>
          </div>
        )}
      </div>

      {/* Gemini AI summary */}
      <div className="card mt-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-semibold">
            <Sparkles size={18} className="text-indigo-600" /> AI summary
          </h2>
          <button className="btn-primary" onClick={generateSummary} disabled={summaryLoading}>
            {summaryLoading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {summaryLoading ? "Generating..." : "Generate AI Summary"}
          </button>
        </div>

        <div className="mt-4">
          <Alert message={summaryError} />
          {/* Shown as plain text, never as HTML */}
          {summary && (
            <p className="whitespace-pre-wrap rounded-lg bg-indigo-50 p-3 text-sm dark:bg-indigo-950/50">{summary}</p>
          )}
          {!summary && !summaryError && !summaryLoading && (
            <p className="text-sm text-slate-500">Click the button to get a short summary of this task from Gemini.</p>
          )}
        </div>
      </div>
    </div>
  );
}
