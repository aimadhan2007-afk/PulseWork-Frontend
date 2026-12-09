export default function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="card flex items-center justify-between p-4">
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <p className="mt-1 text-2xl font-semibold">{value}</p>
      </div>
      <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
        <Icon size={20} />
      </div>
    </div>
  );
}
