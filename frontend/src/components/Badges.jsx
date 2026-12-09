import { statusLabels, priorityLabels } from "../utils/format";

const statusStyles = {
  pending: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  "in-progress": "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  completed: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
};

const priorityStyles = {
  low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  high: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

const base = "inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium";

export const StatusBadge = ({ status }) => (
  <span className={`${base} ${statusStyles[status]}`}>{statusLabels[status]}</span>
);

export const PriorityBadge = ({ priority }) => (
  <span className={`${base} ${priorityStyles[priority]}`}>{priorityLabels[priority]}</span>
);
