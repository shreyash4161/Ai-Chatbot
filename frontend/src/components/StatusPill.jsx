export function StatusPill({ label, value, tone = 'neutral' }) {
  const tones = {
    success: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200',
    warning: 'border-amber-400/20 bg-amber-500/10 text-amber-100',
    info: 'border-cyan-400/20 bg-cyan-500/10 text-cyan-100',
    neutral: 'border-line bg-white/5 text-slate-200'
  };

  return (
    <div className={`rounded-2xl border px-3 py-2 ${tones[tone]}`}>
      <p className="text-[11px] uppercase tracking-[0.25em] opacity-80">{label}</p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}
