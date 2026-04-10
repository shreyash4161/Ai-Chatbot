import {
  appendConversationMessages,
  ensureConversation,
  getConversationContext,
  getConversationById,
  listConversations
} from '../memory/memoryService.js';
import { retrieveRelevantChunks } from '../rag/retrievalService.js';
import { generateAssistantReply } from '../services/chatService.js';
import { AppError } from '../utils/errors.js';

export const sendMessage = async (request, response) => {
  const { conversationId, message } = request.body;

  if (!message?.trim()) {
    throw new AppError(400, 'A message is required');
  }

  const conversation = await ensureConversation(conversationId, message);

  if (!conversation) {
    throw new AppError(404, 'Conversation not found');
  }

  const history = await getConversationContext(conversation.id, 8);
  const relevantChunks = await retrieveRelevantChunks(message, 4).catch(() => []);

  const assistantReply = await generateAssistantReply({
    conversationMessages: [
      ...history,
      {
        role: 'user',
        content: message
      }
    ],
    relevantChunks
  });

  const updatedConversation = await appendConversationMessages(conversation.id, [
    {
      role: 'user',
      content: message
    },
    {
      role: 'assistant',
      content: assistantReply.content,
      metadata: {
        tools: assistantReply.tools,
        citations: relevantChunks
      }
    }
  ]);

  response.json({
    conversationId: updatedConversation.id,
    reply: assistantReply.content,
    tools: assistantReply.tools,
    citations: relevantChunks
  });
};

export const getConversations = async (_request, response) => {
  const conversations = await listConversations();

  response.json(
    conversations.map((conversation) => ({
      id: conversation._id,
      title: conversation.title,
      updatedAt: conversation.updatedAt,
      lastMessage:
        conversation.messages[conversation.messages.length - 1]?.content ?? ''
    }))
  );
};

export const getConversation = async (request, response) => {
  const conversation = await getConversationById(request.params.id);

  if (!conversation) {
    throw new AppError(404, 'Conversation not found');
  }

  response.json({
    id: conversation._id,
    title: conversation.title,
    messages: conversation.messages
  });
};
