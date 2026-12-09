import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { formatDate } from "../utils/format";
import PageHeader from "../components/PageHeader";
import { StatusBadge, PriorityBadge } from "../components/Badges";
import Loader from "../components/Loader";
import Alert from "../components/Alert";

// Admin view: one user's details and the tasks assigned to them
export default function UserDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/users/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  if (error) return <Alert message={error} />;
  if (!data) return <Loader />;

  const { user, tasks } = data;

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/users" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-indigo-600">
        <ArrowLeft size={16} /> Back to users
      </Link>
      <PageHeader title={user.name} subtitle={user.email} />

      <div className="card mb-6 grid gap-4 p-5 sm:grid-cols-3">
        <div>
          <p className="text-xs text-slate-500">Role</p>
          <p className="font-medium capitalize">{user.role}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Account</p>
          <p className={`font-medium ${user.isActive ? "text-green-600" : "text-red-600"}`}>
            {user.isActive ? "Active" : "Deactivated"}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Joined</p>
          <p className="font-medium">{formatDate(user.createdAt)}</p>
        </div>
      </div>

      <div className="card">
        <h2 className="border-b border-slate-100 px-4 py-3 font-semibold dark:border-slate-800">
          Assigned tasks ({tasks.length})
        </h2>
        {tasks.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No tasks assigned to this user.</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {tasks.map((task) => (
              <li key={task._id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <Link to={`/tasks/${task._id}`} className="text-sm font-medium hover:text-indigo-600">{task.title}</Link>
                <div className="flex items-center gap-2">
                  <StatusBadge status={task.status} />
                  <PriorityBadge priority={task.priority} />
                  <span className="text-xs text-slate-500">{formatDate(task.dueDate)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
