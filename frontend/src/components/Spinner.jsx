import { Loader2 } from 'lucide-react';

export function Spinner({ size = 'md', label = '' }) {
  const sizeMap = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-9 w-9',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-2.5 py-6">
      <Loader2 className={`${sizeMap[size] || sizeMap.md} animate-spin text-teal-600`} />
      {label && <p className="text-sm font-medium text-slate-500">{label}</p>}
    </div>
  );
}

export function FullPageLoader({ label = 'Loading InternTrack...' }) {
  return (
    <div className="glass-canvas flex flex-col items-center justify-center">
      <div className="glass-card flex flex-col items-center rounded-3xl px-10 py-8">
        <div className="mb-3 flex items-center gap-2.5">
          <div className="brand-gradient flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white shadow-md shadow-teal-600/25">
            IT
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">InternTrack</span>
        </div>
        <Spinner size="md" label={label} />
      </div>
    </div>
  );
}
