import { Conversation } from '../models/Conversation.js';
import { MemoryProfile } from '../models/MemoryProfile.js';

const buildTitle = (message) => message.trim().split(/\s+/).slice(0, 6).join(' ');

export const ensureConversation = async (conversationId, firstMessage) => {
  if (conversationId) {
    return Conversation.findById(conversationId);
  }

  return Conversation.create({
    title: buildTitle(firstMessage) || 'New conversation'
  });
};

export const appendConversationMessages = async (conversationId, messages) => {
  const conversation = await Conversation.findByIdAndUpdate(
    conversationId,
    {
      $push: {
        messages: {
          $each: messages
        }
      },
      $set: {
        lastActivityAt: new Date()
      }
    },
    {
      new: true
    }
  );

  return conversation;
};

export const getConversationContext = async (conversationId, limit = 8) => {
  if (!conversationId) {
    return [];
  }

  const conversation = await Conversation.findById(conversationId).lean();

  if (!conversation) {
    return [];
  }

  return conversation.messages.slice(-limit);
};

export const listConversations = async () =>
  Conversation.find()
    .sort({ lastActivityAt: -1 })
    .select('_id title updatedAt lastActivityAt messages')
    .lean();

export const getConversationById = async (conversationId) =>
  Conversation.findById(conversationId).lean();

export const getMemoryProfile = async () => {
  let profile = await MemoryProfile.findOne({ userId: 'default' });

  if (!profile) {
    profile = await MemoryProfile.create({
      userId: 'default'
    });
  }

  return profile;
};

export const updateMemoryProfile = async (payload) =>
  MemoryProfile.findOneAndUpdate(
    { userId: 'default' },
    {
      $set: {
        displayName: payload.displayName,
        preferences: payload.preferences
      }
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true
    }
  );

export const formatProfileForPrompt = async () => {
  const profile = await getMemoryProfile();

  return `User profile:
- Name: ${profile.displayName}
- Preferred style: ${profile.preferences.communicationStyle || 'Concise and helpful'}
- Goals: ${profile.preferences.goals || 'Not specified'}
- Notes: ${profile.preferences.notes || 'Not specified'}`;
};
