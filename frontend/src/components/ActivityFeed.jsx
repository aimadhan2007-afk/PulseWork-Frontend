import { formatDateTime } from "../utils/format";

// Workspace activity list. Data comes from /api/activity and updates live via Socket.IO.
export default function ActivityFeed({ activities }) {
  if (activities.length === 0) {
    return <p className="p-4 text-sm text-slate-500">No activity yet.</p>;
  }
  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
      {activities.map((activity) => (
        <li key={activity._id} className="px-4 py-3">
          <p className="text-sm">{activity.message}</p>
          <p className="mt-0.5 text-xs text-slate-500">{formatDateTime(activity.createdAt)}</p>
        </li>
      ))}
    </ul>
  );
}
