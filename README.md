# JARWIS

JARWIS is a full-stack personal AI assistant with:

- React + Tailwind futuristic desktop UI
- Node.js + Express backend
- MongoDB-backed memory and chat history
- Chroma-powered document retrieval for RAG
- OpenAI or Ollama chat + embeddings
- Electron desktop shell with `CommandOrControl + J` global activation
- Basic voice input and spoken replies
- Safe action tools for opening websites and creating files

## Project Structure

```text
JARWIS/
  frontend/   React + Tailwind + Framer Motion
  backend/    Express API, memory, RAG, tools
  electron/   Desktop shell and global shortcut
```

## Features

### 1. Chat System

- Sends user prompts from the React client to the Express backend
- Uses OpenAI chat completions to generate assistant responses
- Preserves multi-turn context with recent history
- Shows a live "Jarwis is thinking..." state

### 2. Memory System

- Stores conversations in MongoDB
- Rehydrates recent messages for context
- Keeps a long-term memory profile with:
  - display name
  - communication style
  - goals
  - notes

### 3. RAG Document Q&A

- Upload `.pdf` or `.txt` files from the UI
- Parses text and chunks the document
- Creates embeddings using OpenAI
- Stores vectors in Chroma
- Retrieves relevant chunks for answers

### 4. Tool System

JARWIS can safely trigger:

- `open_website`
- `create_file`

Created files are restricted to:

```text
backend/storage/tool-workspace
```

### 5. Desktop Shortcut

Electron registers:

```text
CommandOrControl + J
```

Behavior:

- if minimized, restore
- if hidden, show
- if open, focus
- notify the renderer to focus the input field

### 6. Voice Mode

- Speech-to-text through the browser `SpeechRecognition` API
- Text-to-speech through `speechSynthesis`

## Current Stack

- Frontend: React, Tailwind CSS, Framer Motion, Vite, Lucide React
- Backend: Node.js, Express, Mongoose
- Desktop: Electron
- AI providers: Ollama or OpenAI
- Vector retrieval: ChromaDB
- Persistence: MongoDB

## Requirements

- Node.js 22+
- npm 10+
- MongoDB running locally or remotely
- Chroma running locally or remotely
- OpenAI API key

## Environment Setup

Create your environment file:

```bash
Copy-Item .env.example .env
```

Fill these variables:

```env
AI_PROVIDER=ollama
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_CHAT_MODEL=llama3.1:8b
OLLAMA_EMBED_MODEL=nomic-embed-text
MONGODB_URI=mongodb://127.0.0.1:27017/jarwis
CHROMA_URL=http://localhost:8000
CHROMA_COLLECTION=jarwis-documents
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
JARWIS_TOOL_WORKSPACE=./backend/storage/tool-workspace
ELECTRON_RENDERER_URL=http://localhost:5173
VITE_API_BASE_URL=http://localhost:4000/api
```

## AI Provider Modes

### Ollama

Recommended for local-first usage:

```env
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_CHAT_MODEL=llama3.1:8b
OLLAMA_EMBED_MODEL=nomic-embed-text
```

Example model setup:

```bash
ollama pull llama3.1:8b
ollama pull nomic-embed-text
```

### OpenAI

Use this when you want hosted models:

```env
AI_PROVIDER=openai
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
```

## Run Chroma

One simple option is Docker:

```bash
docker run -p 8000:8000 chromadb/chroma
```

Without Docker, use the included PowerShell helper:

```powershell
.\scripts\start-chroma.ps1
```

## Install Dependencies

From the project root:

```bash
npm install
```

## Development

Run everything together:

```bash
npm run dev
```

This starts:

- Express backend on `http://localhost:4000`
- React frontend on `http://localhost:5173`
- Electron shell pointing to the Vite dev server

## Production Build

Build the frontend:

```bash
npm run build
```

Start backend + Electron:

```bash
npm run start
```

## Local Verification

Quick dependency check:

```powershell
.\scripts\check-stack.ps1
```

Recommended smoke test after startup:

1. Start `npm run start`
2. Send `hi my name is shreyash`
3. Send `what is my name?`
4. Upload a `.txt` or `.pdf`
5. Ask JARWIS to summarize or answer from that document

## API Overview

### `GET /api/health`

Health status.

### `POST /api/chat`

Request body:

```json
{
  "conversationId": "optional",
  "message": "Summarize my DBMS notes"
}
```

### `GET /api/conversations`

Returns chat history summaries.

### `GET /api/conversations/:id`

Returns one full conversation.

### `GET /api/memory-profile`

Returns long-term memory profile.

### `PUT /api/memory-profile`

Updates long-term memory profile.

### `GET /api/documents`

Lists uploaded documents.

### `POST /api/documents`

Multipart upload with `document`.

## Notes

- The frontend build has been verified successfully.
- Backend source and Electron source both pass Node syntax checks.
- JARWIS can now run with either `OpenAI` or `Ollama`, selected through `AI_PROVIDER`.
- Electron currently remains on the installed `35.x` line in this workspace because a Windows file lock blocked the local package replacement to the patched major during verification. The app is runnable, but upgrading Electron should be the first follow-up before packaging for distribution.
- This Desktop copy is the active working project location that has been debugged and verified.
