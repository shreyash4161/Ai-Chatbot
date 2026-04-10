import OpenAI from 'openai';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

let openAiClient;

const assistantJsonSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    reply: {
      type: 'string'
    },
    actions: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          name: {
            type: 'string',
            enum: ['open_website', 'create_file']
          },
          arguments: {
            type: 'object',
            additionalProperties: true
          }
        },
        required: ['name', 'arguments']
      }
    }
  },
  required: ['reply', 'actions']
};

const getOpenAiClient = () => {
  if (!env.openAiApiKey) {
    throw new AppError(500, 'OPENAI_API_KEY is missing');
  }

  if (!openAiClient) {
    openAiClient = new OpenAI({
      apiKey: env.openAiApiKey
    });
  }

  return openAiClient;
};

const parseJsonPayload = (content) => {
  if (!content) {
    return {
      reply: 'I was unable to generate a response.',
      actions: []
    };
  }

  try {
    return JSON.parse(content);
  } catch (_error) {
    return {
      reply: content,
      actions: []
    };
  }
};

const buildInstructionBlock = (toolMode = 'auto') => `
You must answer using strict JSON with this exact shape:
{
  "reply": "text for the user",
  "actions": [
    {
      "name": "open_website" | "create_file",
      "arguments": { ... }
    }
  ]
}

Rules:
- Keep "reply" natural and concise.
- Only include actions when the user clearly asked for one.
- Supported actions:
  - open_website: { "url": "https://..." }
  - create_file: { "fileName": "notes.txt", "content": "..." }
- If no action is needed, return an empty actions array.
- Tool mode is "${toolMode}".
`;

const mapMessagesForProvider = (messages) =>
  messages.map((message) => ({
    role: message.role,
    content: message.content
  }));

const createOllamaChatPayload = ({ messages, toolMode }) => ({
  model: env.ollamaChatModel,
  format: assistantJsonSchema,
  stream: false,
  messages: [
    {
      role: 'system',
      content: buildInstructionBlock(toolMode)
    },
    ...mapMessagesForProvider(messages)
  ],
  options: {
    temperature: 0.2
  }
});

const callOllama = async (path, payload) => {
  const response = await fetch(`${env.ollamaBaseUrl}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const text = await response.text();
    throw new AppError(500, `Ollama request failed: ${text || response.statusText}`);
  }

  return response.json();
};

const generateWithOpenAi = async ({ messages }) => {
  const openai = getOpenAiClient();
  const response = await openai.chat.completions.create({
    model: env.openAiModel,
    messages: [
      {
        role: 'system',
        content: buildInstructionBlock('auto')
      },
      ...mapMessagesForProvider(messages)
    ],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'jarwis_response',
        schema: assistantJsonSchema,
        strict: true
      }
    }
  });

  return parseJsonPayload(response.choices[0]?.message?.content);
};

const generateWithOllama = async ({ messages, toolMode = 'auto' }) => {
  const response = await callOllama(
    '/api/chat',
    createOllamaChatPayload({ messages, toolMode })
  );

  return parseJsonPayload(response.message?.content);
};

export const generateAssistantPlan = async ({ messages, toolMode }) => {
  if (env.aiProvider === 'ollama') {
    return generateWithOllama({ messages, toolMode });
  }

  return generateWithOpenAi({ messages, toolMode });
};

export const embedTexts = async (input) => {
  if (env.aiProvider === 'ollama') {
    const results = [];

    for (const item of input) {
      const response = await callOllama('/api/embeddings', {
        model: env.ollamaEmbeddingModel,
        prompt: item
      });
      results.push(response.embedding);
    }

    return results;
  }

  const openai = getOpenAiClient();
  const response = await openai.embeddings.create({
    model: env.openAiEmbeddingModel,
    input
  });

  return response.data.map((item) => item.embedding);
};

export const getAiProviderStatus = async () => {
  if (env.aiProvider === 'ollama') {
    try {
      const response = await fetch(`${env.ollamaBaseUrl}/api/tags`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const payload = await response.json();
      const modelNames = (payload.models ?? []).map((model) => model.name);

      return {
        provider: 'ollama',
        configured: true,
        reachable: true,
        chatModel: env.ollamaChatModel,
        embeddingModel: env.ollamaEmbeddingModel,
        message: 'Ollama reachable',
        models: modelNames
      };
    } catch (error) {
      return {
        provider: 'ollama',
        configured: true,
        reachable: false,
        chatModel: env.ollamaChatModel,
        embeddingModel: env.ollamaEmbeddingModel,
        message: error.message,
        models: []
      };
    }
  }

  return {
    provider: 'openai',
    configured: Boolean(env.openAiApiKey),
    reachable: Boolean(env.openAiApiKey),
    chatModel: env.openAiModel,
    embeddingModel: env.openAiEmbeddingModel,
    message: env.openAiApiKey ? 'OpenAI key configured' : 'OPENAI_API_KEY is missing',
    models: []
  };
};
