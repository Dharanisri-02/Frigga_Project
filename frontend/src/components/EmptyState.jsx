export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="glass-card flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-teal-500/15 text-teal-700 ring-1 ring-teal-500/20">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
