import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useSocket } from "../hooks/useSocket";
import { formatDateTime } from "../utils/format";
import PageHeader from "../components/PageHeader";
import Loader from "../components/Loader";
import Alert from "../components/Alert";

export default function Notifications() {
  const { socket, setUnreadCount } = useSocket();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/notifications")
      .then((res) => {
        setNotifications(res.data.notifications);
        setUnreadCount(res.data.unreadCount);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [setUnreadCount]);

  // New notifications appear instantly at the top
  useEffect(() => {
    if (!socket) return;
    const onNew = (notification) => setNotifications((current) => [notification, ...current]);
    socket.on("notification:new", onNew);
    return () => socket.off("notification:new", onNew);
  }, [socket]);

  const openNotification = async (notification) => {
    if (!notification.read) {
      try {
        await api.put(`/notifications/${notification._id}/read`);
        setNotifications((current) => current.map((n) => (n._id === notification._id ? { ...n, read: true } : n)));
        setUnreadCount((count) => Math.max(0, count - 1));
      } catch (err) {
        setError(getErrorMessage(err));
      }
    }
    if (notification.task) navigate(`/tasks/${notification.task}`);
  };

  const markAllRead = async () => {
    try {
      await api.put("/notifications/read-all");
      setNotifications((current) => current.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Notifications">
        <button className="btn-secondary" onClick={markAllRead}>
          <CheckCheck size={16} /> Mark all as read
        </button>
      </PageHeader>
      <Alert message={error} />

      {loading ? (
        <Loader />
      ) : notifications.length === 0 ? (
        <p className="card p-8 text-center text-sm text-slate-500">You have no notifications.</p>
      ) : (
        <ul className="card divide-y divide-slate-100 dark:divide-slate-800">
          {notifications.map((n) => (
            <li key={n._id}>
              <button
                className={`flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                  n.read ? "" : "bg-indigo-50/60 dark:bg-indigo-950/30"
                }`}
                onClick={() => openNotification(n)}
              >
                <Bell size={16} className={`mt-1 shrink-0 ${n.read ? "text-slate-400" : "text-indigo-600"}`} />
                <span>
                  <span className={`block text-sm ${n.read ? "" : "font-medium"}`}>{n.message}</span>
                  <span className="text-xs text-slate-500">{formatDateTime(n.createdAt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
