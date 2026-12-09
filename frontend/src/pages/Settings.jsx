import { useNavigate } from "react-router-dom";
import { Moon, Sun, LogOut } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import PageHeader from "../components/PageHeader";

export default function Settings() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Settings" />

      <div className="card divide-y divide-slate-100 dark:divide-slate-800">
        <div className="flex items-center justify-between gap-4 p-5">
          <div>
            <h2 className="font-medium">Appearance</h2>
            <p className="text-sm text-slate-500">Currently using {theme} mode.</p>
          </div>
          <button className="btn-secondary" onClick={toggleTheme}>
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            Switch to {theme === "dark" ? "light" : "dark"}
          </button>
        </div>

        <div className="p-5">
          <h2 className="font-medium">Account</h2>
          <p className="text-sm text-slate-500">
            Signed in as {user.email} ({user.role}).
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 p-5">
          <div>
            <h2 className="font-medium">Log out</h2>
            <p className="text-sm text-slate-500">End your session on this device.</p>
          </div>
          <button className="btn-danger" onClick={handleLogout}>
            <LogOut size={16} /> Log out
          </button>
        </div>
      </div>
    </div>
  );
}
