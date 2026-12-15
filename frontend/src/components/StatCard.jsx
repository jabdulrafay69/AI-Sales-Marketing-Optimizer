export default function StatCard({ icon: Icon, label, value, hint, accent = "text-brand-400" }) {
  return (
    <div className="card">
      <div className="flex items-center gap-3">
        {Icon && (
          <div className={`grid h-10 w-10 place-items-center rounded-xl bg-ink-700 ${accent}`}>
            <Icon size={18} />
          </div>
        )}
        <p className="text-sm text-slate-400">{label}</p>
      </div>
      <p className="mt-4 text-2xl font-bold text-white">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
