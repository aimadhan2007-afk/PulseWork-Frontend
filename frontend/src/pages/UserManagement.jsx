import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { formatDate } from "../utils/format";
import PageHeader from "../components/PageHeader";
import Loader from "../components/Loader";
import Alert from "../components/Alert";

export default function UserManagement() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/users")
      .then((res) => setUsers(res.data.users))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Replace one user in the list with the updated one from the server
  const replaceUser = (updated) => setUsers((current) => current.map((u) => (u._id === updated._id ? updated : u)));

  const changeRole = async (userId, role) => {
    setError("");
    try {
      const res = await api.put(`/users/${userId}/role`, { role });
      replaceUser(res.data.user);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const toggleActive = async (target) => {
    setError("");
    try {
      const res = await api.put(`/users/${target._id}/status`, { isActive: !target.isActive });
      replaceUser(res.data.user);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader title="User management" subtitle="Change roles and activate or deactivate accounts" />
      <Alert message={error} />

      {loading ? (
        <Loader />
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="th">Name</th>
                <th className="th">Email</th>
                <th className="th">Role</th>
                <th className="th">Status</th>
                <th className="th">Joined</th>
                <th className="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => {
                const isMe = u._id === me._id;
                return (
                  <tr key={u._id}>
                    <td className="td">
                      <Link to={`/users/${u._id}`} className="font-medium hover:text-indigo-600">{u.name}</Link>
                      {isMe && <span className="ml-2 text-xs text-slate-400">(you)</span>}
                    </td>
                    <td className="td">{u.email}</td>
                    <td className="td">
                      <select
                        className="input w-28 py-1"
                        value={u.role}
                        disabled={isMe}
                        onChange={(e) => changeRole(u._id, e.target.value)}
                        aria-label={`Role for ${u.name}`}
                      >
                        <option value="member">Member</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="td">
                      <span className={u.isActive ? "text-green-600" : "text-red-600"}>
                        {u.isActive ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="td">{formatDate(u.createdAt)}</td>
                    <td className="td text-right">
                      <button className="btn-secondary px-3 py-1" disabled={isMe} onClick={() => toggleActive(u)}>
                        {u.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
