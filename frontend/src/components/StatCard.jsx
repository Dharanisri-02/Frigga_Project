export function StatCard({ title, value, subtitle, icon: Icon, tone = 'teal' }) {
  const toneStyles = {
    teal: 'bg-teal-500/12 text-teal-700 ring-teal-500/20',
    sky: 'bg-sky-500/12 text-sky-700 ring-sky-500/20',
    indigo: 'bg-indigo-500/12 text-indigo-700 ring-indigo-500/20',
    amber: 'bg-amber-500/12 text-amber-700 ring-amber-500/20',
    emerald: 'bg-emerald-500/12 text-emerald-700 ring-emerald-500/20',
    rose: 'bg-rose-500/12 text-rose-700 ring-rose-500/20',
  };

  return (
    <div className="glass-card glass-card-hover rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
          {subtitle && <p className="mt-1.5 text-xs font-medium text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 backdrop-blur-sm ${
              toneStyles[tone] || toneStyles.teal
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
