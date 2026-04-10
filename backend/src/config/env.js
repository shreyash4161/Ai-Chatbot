import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config();

export const env = {
  aiProvider: (process.env.AI_PROVIDER ?? 'openai').toLowerCase(),
  openAiApiKey: process.env.OPENAI_API_KEY ?? '',
  openAiModel: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
  openAiEmbeddingModel: process.env.OPENAI_EMBEDDING_MODEL ?? 'text-embedding-3-small',
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL ?? 'http://127.0.0.1:11434',
  ollamaChatModel: process.env.OLLAMA_CHAT_MODEL ?? 'llama3.1:8b',
  ollamaEmbeddingModel: process.env.OLLAMA_EMBED_MODEL ?? 'nomic-embed-text',
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/jarwis',
  chromaUrl: process.env.CHROMA_URL ?? 'http://localhost:8000',
  chromaCollection: process.env.CHROMA_COLLECTION ?? 'jarwis-documents',
  port: Number.parseInt(process.env.PORT ?? '4000', 10),
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  clientOrigins: (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  toolWorkspace:
    process.env.JARWIS_TOOL_WORKSPACE ??
    path.resolve(process.cwd(), 'storage/tool-workspace')
};
