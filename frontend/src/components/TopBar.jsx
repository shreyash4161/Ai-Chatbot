import { Activity, Minus, Settings2, X } from 'lucide-react';

export function TopBar({ onOpenSettings, backendOnline, providerLabel }) {
  return (
    <header className="flex items-center justify-between border-b border-line bg-slate-950/40 px-5 py-4 backdrop-blur-xl">
      <div>
        <p className="font-display text-sm uppercase tracking-[0.45em] text-glow">
          JARWIS Protocol
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-slate-400">
          <span>
            Press <span className="text-white">Ctrl + J</span> to summon the assistant globally.
          </span>
          <span className="hidden text-slate-600 md:inline">•</span>
          <span className="inline-flex items-center gap-2">
            <Activity className={`h-4 w-4 ${backendOnline ? 'text-emerald-300' : 'text-amber-300'}`} />
            {backendOnline ? 'Systems online' : 'Diagnostics required'}
          </span>
          <span className="hidden text-slate-600 md:inline">•</span>
          <span className="text-slate-300">{providerLabel}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenSettings}
          className="rounded-2xl border border-line bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:border-glow/30 hover:bg-glow/10"
        >
          <span className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-glow" />
            Memory
          </span>
        </button>

        {window.jarwisDesktop ? (
          <>
            <button
              type="button"
              onClick={() => window.jarwisDesktop.minimizeWindow()}
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-line bg-white/5 text-slate-300"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => window.jarwisDesktop.closeWindow()}
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-500/10 text-rose-200"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        ) : null}
      </div>
    </header>
  );
}
