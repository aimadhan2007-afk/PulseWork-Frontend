// One form used by both "Create Task" and "Edit Task".
import { useEffect, useState } from "react";
import { Paperclip } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { toInputDate } from "../utils/format";
import Alert from "./Alert";

const MAX_FILE_MB = 5;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf", "text/plain"];

export default function TaskForm({ task, onSubmit, submitText }) {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";

  const [form, setForm] = useState({
    title: task?.title || "",
    description: task?.description || "",
    priority: task?.priority || "medium",
    status: task?.status || "pending",
    dueDate: toInputDate(task?.dueDate),
    assignedTo: task?.assignedTo?._id || "",
  });
  const [file, setFile] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Admins pick the assignee from the list of users
  useEffect(() => {
    if (!isAdmin) return;
    api.get("/users/directory").then((res) => setUsers(res.data.users)).catch(() => {});
  }, [isAdmin]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFile = (e) => {
    const chosen = e.target.files[0];
    setError("");
    if (!chosen) return setFile(null);
    if (!ALLOWED_TYPES.includes(chosen.type)) {
      e.target.value = "";
      return setError("Allowed files: JPG, PNG, WEBP, PDF or TXT");
    }
    if (chosen.size > MAX_FILE_MB * 1024 * 1024) {
      e.target.value = "";
      return setError(`File must be smaller than ${MAX_FILE_MB} MB`);
    }
    setFile(chosen);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.title.trim()) return setError("Title is required");

    // Only send what the backend expects
    const data = {
      title: form.title,
      description: form.description,
      priority: form.priority,
      status: form.status,
      dueDate: form.dueDate || null,
    };
    if (isAdmin) data.assignedTo = form.assignedTo || null;

    setSaving(true);
    try {
      await onSubmit(data, file);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 p-5">
      <Alert message={error} />

      <div>
        <label className="label" htmlFor="title">Title</label>
        <input id="title" name="title" className="input" value={form.title} onChange={handleChange} maxLength={120} />
      </div>

      <div>
        <label className="label" htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows={5}
          className="input"
          value={form.description}
          onChange={handleChange}
          placeholder="What needs to be done?"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="priority">Priority</label>
          <select id="priority" name="priority" className="input" value={form.priority} onChange={handleChange}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="status">Status</label>
          <select id="status" name="status" className="input" value={form.status} onChange={handleChange}>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="dueDate">Due date</label>
          <input id="dueDate" name="dueDate" type="date" className="input" value={form.dueDate} onChange={handleChange} />
        </div>
      </div>

      {isAdmin ? (
        <div>
          <label className="label" htmlFor="assignedTo">Assign to</label>
          <select id="assignedTo" name="assignedTo" className="input" value={form.assignedTo} onChange={handleChange}>
            <option value="">Unassigned</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name} ({u.role})
              </option>
            ))}
          </select>
        </div>
      ) : (
        <p className="text-sm text-slate-500">Only admins can assign tasks to other people.</p>
      )}

      <div>
        <label className="label" htmlFor="file">Attachment (optional, max 5 MB)</label>
        {task?.attachment?.url && (
          <p className="mb-2 flex items-center gap-1 text-sm text-slate-500">
            <Paperclip size={14} /> Current file: {task.attachment.originalName} (choosing a new file replaces it)
          </p>
        )}
        <input id="file" type="file" className="input" onChange={handleFile} accept=".jpg,.jpeg,.png,.webp,.pdf,.txt" />
      </div>

      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? "Saving..." : submitText}
        </button>
      </div>
    </form>
  );
}
