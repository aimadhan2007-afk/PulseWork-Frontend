import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ListTodo,
  PlusCircle,
  MessageSquare,
  Bell,
  Users,
  User,
  Settings,
  X,
  Zap,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const { unreadCount } = useSocket();

  const links = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/tasks", label: "Tasks", icon: ListTodo },
    { to: "/tasks/new", label: "New Task", icon: PlusCircle },
    { to: "/chat", label: "Chat", icon: MessageSquare },
    { to: "/notifications", label: "Notifications", icon: Bell, badge: unreadCount },
    ...(user.role === "admin" ? [{ to: "/users", label: "Users", icon: Users }] : []),
    { to: "/profile", label: "Profile", icon: User },
    { to: "/settings", label: "Settings", icon: Settings },
  ];

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
        : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
    }`;

  return (
    <>
      {/* Dark overlay behind the drawer on mobile */}
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform dark:border-slate-800 dark:bg-slate-900 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <span className="rounded-lg bg-indigo-600 p-1.5 text-white">
              <Zap size={16} />
            </span>
            PulseWorks AI
          </div>
          <button className="lg:hidden" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {links.map(({ to, label, icon: Icon, badge }) => (
            <NavLink key={to} to={to} end={to === "/tasks"} className={linkClass} onClick={onClose}>
              <Icon size={18} />
              <span className="flex-1">{label}</span>
              {badge > 0 && (
                <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">{badge}</span>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
