import { motion } from 'framer-motion';

const suggestedPrompts = [
  'Summarize my latest uploaded notes',
  'Remember that my name is Shreyash',
  'Open google.com',
  'Create file study-plan.txt with a 5-point DBMS revision plan'
];

export function QuickActions({ onSelectPrompt }) {
  return (
    <section className="rounded-[28px] border border-line bg-white/[0.03] p-5 shadow-panel backdrop-blur-xl">
      <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Quick launch</p>
      <div className="mt-4 grid gap-3">
        {suggestedPrompts.map((prompt) => (
          <motion.button
            key={prompt}
            whileHover={{ x: 4 }}
            type="button"
            onClick={() => onSelectPrompt(prompt)}
            className="rounded-2xl border border-line bg-slate-950/30 px-4 py-3 text-left text-sm text-slate-200 transition hover:border-glow/30 hover:bg-glow/10"
          >
            {prompt}
          </motion.button>
        ))}
      </div>
    </section>
  );
}
