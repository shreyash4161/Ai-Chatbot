import { useEffect } from 'react';
import { Mic, MicOff, SendHorizonal, Sparkles } from 'lucide-react';

export function ChatComposer({
  input,
  onInputChange,
  onSubmit,
  isLoading,
  isListening,
  voiceSupported,
  onToggleListening,
  inputRef
}) {
  useEffect(() => {
    if (!inputRef?.current) {
      return;
    }

    inputRef.current.style.height = '0px';
    inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 192)}px`;
  }, [input, inputRef]);

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-[28px] border border-glow/15 bg-panel/80 p-3 shadow-neon backdrop-blur-xl"
    >
      <div className="mb-3 flex items-center gap-2 px-2 text-xs uppercase tracking-[0.3em] text-slate-400">
        <Sparkles className="h-4 w-4 text-glow" />
        Command the assistant
      </div>

      <div className="flex items-end gap-3">
        <textarea
          ref={inputRef}
          rows={1}
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              onSubmit(event);
            }
          }}
          placeholder="Ask JARWIS anything, or say: open google / create file notes.txt"
          className="max-h-48 min-h-14 flex-1 resize-none overflow-y-auto bg-transparent px-3 py-3 text-base text-white outline-none placeholder:text-slate-500"
        />

        {voiceSupported ? (
          <button
            type="button"
            onClick={onToggleListening}
            className={`flex h-12 w-12 items-center justify-center rounded-2xl border transition ${
              isListening
                ? 'border-rose-400/40 bg-rose-500/15 text-rose-300'
                : 'border-glow/20 bg-white/5 text-glow hover:bg-glow/10'
            }`}
          >
            {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>
        ) : null}

        <button
          type="submit"
          disabled={isLoading}
          className="flex h-12 items-center gap-2 rounded-2xl border border-glow/30 bg-glow/15 px-5 text-sm font-medium text-white transition hover:bg-glow/25 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <SendHorizonal className="h-4 w-4" />
          {isLoading ? 'Thinking...' : 'Send'}
        </button>
      </div>
    </form>
  );
}
