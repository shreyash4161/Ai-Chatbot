import { AnimatePresence, motion } from 'framer-motion';

export function MemoryModal({ open, profile, onChange, onSave, onClose, isSaving }) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="w-full max-w-2xl rounded-[32px] border border-glow/15 bg-panel p-6 shadow-panel"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-2xl text-white">Long-term memory</p>
                <p className="mt-1 text-sm text-slate-400">
                  Tune how JARWIS remembers your style, goals, and operating notes.
                </p>
              </div>
              <button
                type="button"
                className="rounded-2xl border border-line px-4 py-2 text-sm text-slate-300"
                onClick={onClose}
              >
                Close
              </button>
            </div>

            <div className="mt-6 grid gap-4">
              <label className="grid gap-2">
                <span className="text-sm text-slate-300">Display name</span>
                <input
                  value={profile.displayName}
                  onChange={(event) => onChange('displayName', event.target.value)}
                  className="rounded-2xl border border-line bg-slate-950/40 px-4 py-3 text-white outline-none"
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm text-slate-300">Communication style</span>
                <input
                  value={profile.preferences.communicationStyle}
                  onChange={(event) =>
                    onChange('preferences.communicationStyle', event.target.value)
                  }
                  className="rounded-2xl border border-line bg-slate-950/40 px-4 py-3 text-white outline-none"
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm text-slate-300">Goals</span>
                <textarea
                  rows={3}
                  value={profile.preferences.goals}
                  onChange={(event) => onChange('preferences.goals', event.target.value)}
                  className="rounded-2xl border border-line bg-slate-950/40 px-4 py-3 text-white outline-none"
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm text-slate-300">Notes</span>
                <textarea
                  rows={4}
                  value={profile.preferences.notes}
                  onChange={(event) => onChange('preferences.notes', event.target.value)}
                  className="rounded-2xl border border-line bg-slate-950/40 px-4 py-3 text-white outline-none"
                />
              </label>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onSave}
                disabled={isSaving}
                className="rounded-2xl border border-glow/30 bg-glow/15 px-5 py-3 text-sm text-white disabled:opacity-60"
              >
                {isSaving ? 'Saving...' : 'Save memory profile'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
