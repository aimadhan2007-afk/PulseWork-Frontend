// Layout for Login and Register: a centered card. Logged-in users are sent to the dashboard.
import { Navigate, Outlet } from "react-router-dom";
import { Zap } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import Loader from "../components/Loader";

export default function AuthLayout() {
  const { user, loading } = useAuth();

  if (loading) return <Loader />;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2 text-2xl font-semibold">
          <span className="rounded-lg bg-indigo-600 p-2 text-white">
            <Zap size={20} />
          </span>
          PulseWorks AI
        </div>
        <div className="card p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
