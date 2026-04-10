import { motion } from 'framer-motion';
import { Bot, ExternalLink, Globe, Quote, User, Wrench } from 'lucide-react';

export function ChatMessage({ message }) {
  const isAssistant = message.role === 'assistant';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-4 ${isAssistant ? 'justify-start' : 'justify-end'}`}
    >
      {isAssistant && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-glow/30 bg-glow/10">
          <Bot className="h-4 w-4 text-glow" />
        </div>
      )}

      <div
        className={`max-w-3xl rounded-[28px] border px-5 py-4 shadow-panel ${
          isAssistant
            ? 'border-glow/15 bg-white/8 text-slate-100'
            : 'border-flare/30 bg-flare/15 text-white'
        }`}
      >
        <div className="whitespace-pre-wrap text-[15px] leading-7">{message.content}</div>

        {!!message.metadata?.tools?.length && (
          <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
            {message.metadata.tools.map((tool) => (
              <div
                key={tool.id}
                className="rounded-2xl border border-glow/15 bg-slate-950/35 px-3 py-2 text-sm"
              >
                <div className="flex items-center gap-2 text-glow">
                  <Wrench className="h-4 w-4" />
                  <span>{tool.name}</span>
                </div>
                {tool.result?.payload?.url ? (
                  <button
                    type="button"
                    className="mt-2 inline-flex items-center gap-2 text-slate-200 underline"
                    onClick={() => window.open(tool.result.payload.url, '_blank', 'noopener')}
                  >
                    <Globe className="h-4 w-4" />
                    Open website
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        )}

        {!!message.metadata?.citations?.length && (
          <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-slate-400">
              <Quote className="h-4 w-4 text-glow" />
              Retrieved context
            </div>
            {message.metadata.citations.slice(0, 2).map((citation, index) => (
              <div
                key={`${citation.metadata?.source || 'citation'}-${index}`}
                className="rounded-2xl border border-white/10 bg-slate-950/30 px-3 py-3 text-sm text-slate-300"
              >
                <p className="line-clamp-3 leading-6">{citation.content}</p>
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                  <ExternalLink className="h-3.5 w-3.5 text-glow" />
                  {citation.metadata?.source || 'Document memory'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {!isAssistant && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-flare/30 bg-flare/20">
          <User className="h-4 w-4 text-white" />
        </div>
      )}
    </motion.article>
  );
}
