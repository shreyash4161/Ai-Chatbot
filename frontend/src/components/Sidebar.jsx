import { motion } from 'framer-motion';
import { Bot, History, MessageSquarePlus, Upload } from 'lucide-react';

export function Sidebar({
  conversations,
  activeConversationId,
  documents,
  onStartNewConversation,
  onSelectConversation,
  onUploadDocument,
  uploadState
}) {
  return (
    <aside className="hidden w-[320px] shrink-0 border-r border-line bg-panel/55 backdrop-blur-xl lg:flex lg:flex-col">
      <div className="border-b border-line px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-glow/30 bg-glow/10 shadow-neon">
            <Bot className="h-5 w-5 text-glow" />
          </div>
          <div>
            <p className="font-display text-xl tracking-[0.3em] text-white">JARWIS</p>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">
              Neural Operator Console
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 px-6 py-5">
        <button
          type="button"
          onClick={onStartNewConversation}
          className="flex items-center justify-between rounded-2xl border border-flare/25 bg-flare/10 px-4 py-3 text-sm text-white transition hover:bg-flare/20"
        >
          <span className="flex items-center gap-3">
            <MessageSquarePlus className="h-4 w-4 text-glow" />
            New conversation
          </span>
          <span className="text-xs text-slate-300">Reset</span>
        </button>

        <label className="group flex cursor-pointer items-center justify-between rounded-2xl border border-glow/20 bg-white/5 px-4 py-3 text-sm text-slate-200 transition hover:border-glow/40 hover:bg-glow/10">
          <span className="flex items-center gap-3">
            <Upload className="h-4 w-4 text-glow" />
            Ingest documents
          </span>
          <span className="text-xs text-slate-400">
            {uploadState === 'uploading' ? 'Working...' : 'PDF/TXT'}
          </span>
          <input
            className="hidden"
            type="file"
            accept=".pdf,.txt,text/plain,application/pdf"
            onChange={(event) => {
              const file = event.target.files?.[0];

              if (file) {
                onUploadDocument(file);
                event.target.value = '';
              }
            }}
          />
        </label>
      </div>

      <div className="flex-1 overflow-hidden px-4 pb-4">
        <div className="grid h-full grid-rows-[1fr_auto] gap-4">
          <section className="overflow-hidden rounded-3xl border border-line bg-white/5">
            <div className="flex items-center gap-2 border-b border-line px-5 py-4">
              <History className="h-4 w-4 text-glow" />
              <p className="text-sm font-medium text-slate-100">Conversation history</p>
            </div>
            <div className="max-h-full space-y-2 overflow-y-auto px-3 py-3">
              {conversations.length ? (
                conversations.map((conversation) => (
                  <motion.button
                    key={conversation.id}
                    whileHover={{ x: 4 }}
                    type="button"
                    onClick={() => onSelectConversation(conversation.id)}
                    className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                      activeConversationId === conversation.id
                        ? 'border-glow/60 bg-glow/10'
                        : 'border-transparent bg-slate-950/30 hover:border-line hover:bg-white/5'
                    }`}
                  >
                    <p className="truncate text-sm font-medium text-white">
                      {conversation.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                      {conversation.lastMessage || 'No messages yet'}
                    </p>
                  </motion.button>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-line bg-slate-950/20 px-4 py-6 text-sm text-slate-400">
                  Your recent conversations will appear here once you send a prompt.
                </div>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-white/5 px-5 py-4">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
              Indexed documents
            </p>
            <div className="mt-3 space-y-2">
              {documents.length ? (
                documents.map((document) => (
                  <div
                    key={document.name}
                    className="rounded-2xl border border-line bg-slate-950/40 px-3 py-2 text-sm text-slate-200"
                  >
                    <p className="truncate">{document.name}</p>
                    {document.chunkCount ? (
                      <p className="mt-1 text-xs text-slate-400">
                        {document.chunkCount} indexed chunks
                      </p>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400">No documents ingested yet.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </aside>
  );
}
