import { Link, useNavigate } from "react-router-dom";
import { Menu, Moon, Sun, Bell, LogOut } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { useSocket } from "../hooks/useSocket";

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { unreadCount } = useSocket();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const iconButton =
    "relative rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900">
      <button className={`${iconButton} lg:hidden`} onClick={onMenuClick} aria-label="Open menu">
        <Menu size={20} />
      </button>
      <div className="hidden lg:block" />

      <div className="flex items-center gap-1">
        <button className={iconButton} onClick={toggleTheme} aria-label="Toggle dark mode">
          {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <Link to="/notifications" className={iconButton} aria-label="Notifications">
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] text-white">
              {unreadCount}
            </span>
          )}
        </Link>

        <Link to="/profile" className="ml-2 hidden items-center gap-2 sm:flex">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-medium text-white">
            {user.name.charAt(0).toUpperCase()}
          </span>
          <span className="text-sm">
            <span className="block font-medium leading-tight">{user.name}</span>
            <span className="block text-xs capitalize text-slate-500">{user.role}</span>
          </span>
        </Link>

        <button className={`${iconButton} ml-1`} onClick={handleLogout} aria-label="Log out">
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
}
