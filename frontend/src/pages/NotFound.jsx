import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-4 text-center">
      <h1 className="text-4xl font-semibold">404</h1>
      <p className="text-slate-500">This page does not exist.</p>
      <Link to="/dashboard" className="btn-primary">Go to dashboard</Link>
    </div>
  );
}
