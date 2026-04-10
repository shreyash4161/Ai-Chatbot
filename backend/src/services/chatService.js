import { formatProfileForPrompt } from '../memory/memoryService.js';
import { generateAssistantPlan } from './aiProviders.js';
import { executeTool } from '../tools/actionExecutor.js';

const systemPrompt = `You are JARWIS, a futuristic personal AI assistant.
You are concise, proactive, and clear.
If personal knowledge from retrieved documents is supplied, prioritize it.
If a user asks for an action you can perform safely, call the appropriate tool.
When a tool result is returned, explain what happened naturally.`;

const toProviderMessages = (messages) =>
  messages.map((message) => ({
    role: message.role,
    content: message.content
  }));

export const generateAssistantReply = async ({
  conversationMessages,
  relevantChunks
}) => {
  const profileContext = await formatProfileForPrompt();
  const ragContext = relevantChunks.length
    ? `Relevant document context:\n${relevantChunks
        .map(
          (chunk, index) =>
            `[${index + 1}] ${chunk.content}\nSource: ${chunk.metadata?.source || 'unknown'}`
        )
        .join('\n\n')}`
    : 'Relevant document context: none';

  const messages = [
    {
      role: 'system',
      content: `${systemPrompt}\n\n${profileContext}\n\n${ragContext}`
    },
    ...toProviderMessages(conversationMessages)
  ];

  const initialPlan = await generateAssistantPlan({
    messages,
    toolMode: 'auto'
  });

  if (!initialPlan) {
    return {
      content: 'I was unable to generate a response.',
      tools: []
    };
  }

  if (!initialPlan.actions?.length) {
    return {
      content: initialPlan.reply ?? 'I was unable to generate a response.',
      tools: []
    };
  }

  const toolResults = [];

  for (const action of initialPlan.actions) {
    const result = await executeTool(action.name, action.arguments);

    toolResults.push({
      id: `${action.name}-${toolResults.length + 1}`,
      name: action.name,
      result
    });
  }

  const toolSummary = toolResults
    .map((tool) => `${tool.name}: ${JSON.stringify(tool.result)}`)
    .join('\n');

  const finalPlan = await generateAssistantPlan({
    messages: [
      ...messages,
      {
        role: 'assistant',
        content: initialPlan.reply || 'I performed an action for the user.'
      },
      {
        role: 'system',
        content: `The requested actions were executed with these results:\n${toolSummary}\nRespond to the user, summarize the outcome, and do not request more actions.`
      }
    ],
    toolMode: 'disabled'
  });

  return {
    content: finalPlan.reply || 'The action completed, but I could not summarize it.',
    tools: toolResults
  };
};
