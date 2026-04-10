import { AnimatePresence, motion } from 'framer-motion';
import { startTransition, useEffect, useMemo, useRef, useState } from 'react';
import { BrainCircuit, Cpu, FileStack, Volume2 } from 'lucide-react';
import { api } from './lib/api';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ChatMessage } from './components/ChatMessage';
import { ChatComposer } from './components/ChatComposer';
import { MemoryModal } from './components/MemoryModal';
import { QuickActions } from './components/QuickActions';
import { StatusPill } from './components/StatusPill';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';

const emptyProfile = {
  displayName: 'Operator',
  preferences: {
    communicationStyle: 'Concise and helpful',
    goals: '',
    notes: ''
  }
};

const updateNestedValue = (object, path, value) => {
  const keys = path.split('.');
  const cloned = structuredClone(object);
  let current = cloned;

  keys.slice(0, -1).forEach((key) => {
    current[key] = current[key] ?? {};
    current = current[key];
  });

  current[keys[keys.length - 1]] = value;
  return cloned;
};

function App() {
  const inputRef = useRef(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const [systemStatus, setSystemStatus] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'JARWIS online. Ask about your documents, save preferences, or trigger actions like opening a website or creating a file.',
      metadata: {}
    }
  ]);
  const [input, setInput] = useState('');
  const [documents, setDocuments] = useState([]);
  const [memoryProfile, setMemoryProfile] = useState(emptyProfile);
  const [isMemoryModalOpen, setIsMemoryModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingMemory, setIsSavingMemory] = useState(false);
  const [uploadState, setUploadState] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('System ready');

  const voice = useSpeechRecognition({
    onResult: (transcript, isFinal) => {
      setInput(transcript);

      if (isFinal) {
        inputRef.current?.focus();
      }
    }
  });

  useEffect(() => {
    const bootstrap = async () => {
      const health = await api.getHealth();
      setBackendOnline(Boolean(health.ok));
      setSystemStatus(health.services);

      const [conversationList, documentList, profile] = await Promise.all([
        api.getConversations().catch(() => []),
        api.listDocuments().catch(() => []),
        api.getMemoryProfile().catch(() => emptyProfile)
      ]);

      setConversations(conversationList);
      setDocuments(documentList);
      setMemoryProfile({
        displayName: profile.displayName ?? emptyProfile.displayName,
        preferences: {
          ...emptyProfile.preferences,
          ...profile.preferences
        }
      });
      setStatusMessage('Backend connected');
    };

    bootstrap().catch((error) => {
      setBackendOnline(false);
      setStatusMessage(error.message);
    });
  }, []);

  useEffect(() => {
    const refreshSystemStatus = async () => {
      try {
        const status = await api.getSystemStatus();
        setBackendOnline(Boolean(status.ok));
        setSystemStatus(status.services);
      } catch (_error) {
        setBackendOnline(false);
      }
    };

    const intervalId = window.setInterval(refreshSystemStatus, 10000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (!window.jarwisDesktop?.onFocusInput) {
      return undefined;
    }

    return window.jarwisDesktop.onFocusInput(() => {
      inputRef.current?.focus();
    });
  }, []);

  const loadConversation = async (conversationId) => {
    setStatusMessage('Loading conversation...');
    const conversation = await api.getConversation(conversationId);

    startTransition(() => {
      setActiveConversationId(conversationId);
      setMessages(conversation.messages);
    });
    setStatusMessage('Conversation loaded');
  };

  const assistantStatus = useMemo(() => {
    if (isLoading) {
      return 'Jarwis is thinking...';
    }

    if (voice.isListening) {
      return 'Voice capture active';
    }

    return statusMessage;
  }, [isLoading, statusMessage, voice.isListening]);

  const providerLabel = useMemo(() => {
    if (!systemStatus?.ai) {
      return 'Awaiting provider status';
    }

    return `${systemStatus.ai.provider} • ${systemStatus.ai.chatModel}`;
  }, [systemStatus]);

  const dependencyWarnings = useMemo(() => {
    if (!systemStatus) {
      return [];
    }

    const warnings = [];

    if (!systemStatus.ai?.configured) {
      if (systemStatus.ai?.provider === 'openai') {
        warnings.push('OpenAI key missing: set OPENAI_API_KEY in backend/.env');
      } else {
        warnings.push('AI provider is not configured correctly in backend/.env');
      }
    }

    if (systemStatus.ai?.configured && !systemStatus.ai?.reachable) {
      if (systemStatus.ai?.provider === 'ollama') {
        warnings.push(
          `Ollama unavailable: ${systemStatus.ai?.message || 'start Ollama and pull the configured model'}`
        );
      } else {
        warnings.push(`AI provider unavailable: ${systemStatus.ai?.message || 'check configuration'}`);
      }
    }

    if (!systemStatus.mongodb?.connected) {
      warnings.push(
        `MongoDB unavailable: ${systemStatus.mongodb?.lastError || 'start MongoDB or update MONGODB_URI'}`
      );
    }

    if (!systemStatus.chroma?.reachable) {
      warnings.push(
        `Chroma unavailable: ${systemStatus.chroma?.message || 'start Chroma on the configured URL'}`
      );
    }

    return warnings;
  }, [systemStatus]);

  const speakReply = (text) => {
    if (!('speechSynthesis' in window)) {
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const refreshCollections = async () => {
    const [conversationList, documentList] = await Promise.all([
      api.getConversations().catch(() => []),
      api.listDocuments().catch(() => [])
    ]);

    setConversations(conversationList);
    setDocuments(documentList);
  };

  const startNewConversation = () => {
    setActiveConversationId(null);
    setMessages([
      {
        role: 'assistant',
        content:
          'Fresh workspace ready. Ask me to chat, remember something, search your uploaded docs, or perform a safe action.',
        metadata: {}
      }
    ]);
    setStatusMessage('New conversation ready');
    inputRef.current?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedInput = input.trim();
    if (!trimmedInput || isLoading) {
      return;
    }

    const userMessage = {
      role: 'user',
      content: trimmedInput,
      metadata: {}
    };

    setMessages((currentMessages) => [...currentMessages, userMessage]);
    setInput('');
    setIsLoading(true);
    setStatusMessage('Dispatching prompt...');

    try {
      const payload = await api.sendMessage({
        conversationId: activeConversationId,
        message: trimmedInput
      });

      const assistantMessage = {
        role: 'assistant',
        content: payload.reply,
        metadata: {
          tools: payload.tools,
          citations: payload.citations
        }
      };

      setMessages((currentMessages) => [...currentMessages, assistantMessage]);
      setActiveConversationId(payload.conversationId);
      setStatusMessage('Response received');
      speakReply(payload.reply);

      if (payload.tools?.length) {
        payload.tools.forEach((tool) => {
          if (tool.result?.payload?.url) {
            window.open(tool.result.payload.url, '_blank', 'noopener');
          }
        });
      }

      await refreshCollections();
    } catch (error) {
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          role: 'assistant',
          content: `I hit an issue: ${error.message}`,
          metadata: {}
        }
      ]);
      setStatusMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadDocument = async (file) => {
    setUploadState('uploading');
    setStatusMessage(`Indexing ${file.name}...`);

    try {
      await api.uploadDocument(file);
      setStatusMessage(`${file.name} indexed into Jarwis memory`);
      await refreshCollections();
    } catch (error) {
      setStatusMessage(error.message);
    } finally {
      setUploadState('idle');
    }
  };

  const handleSaveProfile = async () => {
    setIsSavingMemory(true);

    try {
      await api.updateMemoryProfile(memoryProfile);
      setStatusMessage('Long-term memory updated');
      setIsMemoryModalOpen(false);
    } catch (error) {
      setStatusMessage(error.message);
    } finally {
      setIsSavingMemory(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-abyss text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(111,124,255,0.24),transparent_35%),radial-gradient(circle_at_80%_20%,rgba(106,242,255,0.16),transparent_30%),linear-gradient(180deg,#050816_0%,#060b18_55%,#04060d_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-grid bg-[size:48px_48px] opacity-30" />

      <div className="relative flex min-h-screen">
        <Sidebar
          conversations={conversations}
          activeConversationId={activeConversationId}
          documents={documents}
          onStartNewConversation={startNewConversation}
          onSelectConversation={loadConversation}
          onUploadDocument={handleUploadDocument}
          uploadState={uploadState}
        />

        <main className="flex min-h-screen flex-1 flex-col">
          <TopBar
            onOpenSettings={() => setIsMemoryModalOpen(true)}
            backendOnline={backendOnline}
            providerLabel={providerLabel}
          />

          <section className="grid flex-1 gap-6 px-4 py-4 md:px-6 lg:grid-cols-[1fr_340px] lg:px-8 lg:py-6">
            <div className="relative overflow-hidden rounded-[32px] border border-line bg-white/[0.03] shadow-panel backdrop-blur-xl">
              <div className="border-b border-line px-6 py-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-display text-4xl uppercase tracking-[0.28em] text-white">
                      Personal AI Core
                    </p>
                    <p className="mt-2 max-w-2xl text-sm text-slate-400">
                      Intelligent chat, persistent memory, document retrieval, command
                      execution, and a summon-anywhere desktop shell.
                    </p>
                    <div className="mt-4 grid gap-3 md:grid-cols-3">
                      <StatusPill
                        label="Backend"
                        value={backendOnline ? 'Online' : 'Offline'}
                        tone={backendOnline ? 'success' : 'warning'}
                      />
                      <StatusPill
                        label="Provider"
                        value={systemStatus?.ai?.provider || 'Unknown'}
                        tone="info"
                      />
                      <StatusPill
                        label="Document memory"
                        value={`${documents.length} indexed`}
                        tone="neutral"
                      />
                    </div>
                    {dependencyWarnings.length ? (
                      <div className="mt-4 space-y-2">
                        {dependencyWarnings.map((warning) => (
                          <div
                            key={warning}
                            className="rounded-2xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100"
                          >
                            {warning}
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="rounded-full border border-glow/20 bg-glow/10 px-4 py-2 text-xs uppercase tracking-[0.3em] text-glow">
                    {assistantStatus}
                  </div>
                </div>
              </div>

              <div className="flex h-[calc(100vh-250px)] flex-col px-4 pb-4 pt-4 md:px-6">
                <div className="flex-1 space-y-4 overflow-y-auto pr-1">
                  <AnimatePresence initial={false}>
                    {messages.map((message, index) => (
                      <ChatMessage key={`${message.role}-${index}-${message.content}`} message={message} />
                    ))}
                  </AnimatePresence>

                  {messages.length === 1 && !isLoading ? (
                    <motion.div
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-[28px] border border-dashed border-line bg-slate-950/20 p-6 text-slate-300"
                    >
                      <p className="font-display text-lg uppercase tracking-[0.28em] text-white">
                        Operator ready
                      </p>
                      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
                        Use the quick launch prompts, upload your notes, or start with a
                        natural message. JARWIS will keep recent context, query your local
                        document memory, and use Ollama for local responses.
                      </p>
                    </motion.div>
                  ) : null}

                  {isLoading ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="inline-flex items-center gap-3 rounded-full border border-glow/20 bg-glow/10 px-4 py-2 text-sm text-glow"
                    >
                      <span className="h-2 w-2 animate-pulse rounded-full bg-glow" />
                      Jarwis is thinking...
                    </motion.div>
                  ) : null}
                </div>

                <div className="mt-4">
                  <ChatComposer
                    input={input}
                    onInputChange={setInput}
                    onSubmit={handleSubmit}
                    isLoading={isLoading}
                    isListening={voice.isListening}
                    voiceSupported={voice.isSupported}
                    onToggleListening={() =>
                      voice.isListening ? voice.stop() : voice.start()
                    }
                    inputRef={inputRef}
                  />
                </div>
              </div>
            </div>

            <aside className="grid gap-4">
              <QuickActions onSelectPrompt={setInput} />

              <section className="rounded-[28px] border border-line bg-white/[0.03] p-5 shadow-panel backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl border border-glow/30 bg-glow/10 p-3">
                    <Cpu className="h-5 w-5 text-glow" />
                  </div>
                  <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                      Shortcut mode
                    </p>
                    <p className="mt-1 text-lg text-white">Global summon active</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-7 text-slate-300">
                  Press <span className="text-white">Ctrl + J</span> at any time to restore
                  JARWIS, focus the prompt, and continue where you left off.
                </p>
              </section>

              <section className="rounded-[28px] border border-line bg-white/[0.03] p-5 shadow-panel backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl border border-glow/30 bg-glow/10 p-3">
                    <FileStack className="h-5 w-5 text-glow" />
                  </div>
                  <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                      Retrieval memory
                    </p>
                    <p className="mt-1 text-lg text-white">{documents.length} source files</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-7 text-slate-300">
                  Upload your DBMS notes, project docs, or references. JARWIS will embed,
                  index, and retrieve the best matching chunks before answering.
                </p>
              </section>

              <section className="rounded-[28px] border border-line bg-white/[0.03] p-5 shadow-panel backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl border border-glow/30 bg-glow/10 p-3">
                    <BrainCircuit className="h-5 w-5 text-glow" />
                  </div>
                  <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                      Live diagnostics
                    </p>
                    <p className="mt-1 text-lg text-white">
                      {systemStatus?.ai?.chatModel || 'Awaiting model status'}
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid gap-3">
                  <StatusPill
                    label="AI"
                    value={systemStatus?.ai?.reachable ? 'Reachable' : 'Unavailable'}
                    tone={systemStatus?.ai?.reachable ? 'success' : 'warning'}
                  />
                  <StatusPill
                    label="MongoDB"
                    value={systemStatus?.mongodb?.connected ? 'Connected' : 'Disconnected'}
                    tone={systemStatus?.mongodb?.connected ? 'success' : 'warning'}
                  />
                  <StatusPill
                    label="Chroma"
                    value={systemStatus?.chroma?.reachable ? 'Reachable' : 'Unavailable'}
                    tone={systemStatus?.chroma?.reachable ? 'success' : 'warning'}
                  />
                </div>
              </section>

              <section className="rounded-[28px] border border-line bg-white/[0.03] p-5 shadow-panel backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl border border-glow/30 bg-glow/10 p-3">
                    <Volume2 className="h-5 w-5 text-glow" />
                  </div>
                  <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                      Voice link
                    </p>
                    <p className="mt-1 text-lg text-white">
                      {voice.isSupported ? 'Live speech ready' : 'Browser speech unavailable'}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-7 text-slate-300">
                  Use the microphone button to dictate prompts. Replies can also be spoken
                  back through your system voice output.
                </p>
              </section>
            </aside>
          </section>
        </main>
      </div>

      <MemoryModal
        open={isMemoryModalOpen}
        profile={memoryProfile}
        onChange={(path, value) =>
          setMemoryProfile((currentProfile) => updateNestedValue(currentProfile, path, value))
        }
        onSave={handleSaveProfile}
        onClose={() => setIsMemoryModalOpen(false)}
        isSaving={isSavingMemory}
      />
    </div>
  );
}

export default App;
