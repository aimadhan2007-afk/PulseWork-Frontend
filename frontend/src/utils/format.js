// Small helpers for showing dates and labels.

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "No due date";

export const formatDateTime = (value) =>
  new Date(value).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

// Used for <input type="date"> (needs YYYY-MM-DD)
export const toInputDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "");

export const statusLabels = { pending: "Pending", "in-progress": "In Progress", completed: "Completed" };
export const priorityLabels = { low: "Low", medium: "Medium", high: "High" };

export const isOverdue = (task) =>
  task.dueDate && task.status !== "completed" && new Date(task.dueDate) < new Date(new Date().toDateString());

export const isImageUrl = (url = "") => /\.(jpe?g|png|webp|gif)$/i.test(url.split("?")[0]);
