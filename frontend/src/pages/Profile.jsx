import { useState } from "react";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { formatDate } from "../utils/format";
import PageHeader from "../components/PageHeader";
import Alert from "../components/Alert";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user.name);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (name.trim().length < 2) return setError("Name must be at least 2 characters");

    setSaving(true);
    try {
      const res = await api.put("/auth/me", { name });
      setUser(res.data.user);
      setMessage("Profile updated");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="My profile" />

      <div className="card mb-6 grid gap-4 p-5 sm:grid-cols-2">
        <div>
          <p className="text-xs text-slate-500">Email</p>
          <p className="font-medium">{user.email}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Role</p>
          <p className="font-medium capitalize">{user.role}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Account status</p>
          <p className="font-medium text-green-600">{user.isActive ? "Active" : "Deactivated"}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Member since</p>
          <p className="font-medium">{formatDate(user.createdAt)}</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="card space-y-4 p-5">
        <h2 className="font-semibold">Edit name</h2>
        <Alert message={error} />
        {message && <p className="text-sm text-green-600">{message}</p>}
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </button>
      </form>
    </div>
  );
}
