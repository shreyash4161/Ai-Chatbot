import { env } from '../config/env.js';
import { getDatabaseStatus } from '../config/database.js';
import { getRawChromaClient } from '../rag/chromaClient.js';
import { getAiProviderStatus } from './aiProviders.js';

const getChromaStatus = async () => {
  try {
    const client = getRawChromaClient();
    await client.listCollections();

    return {
      reachable: true,
      url: env.chromaUrl,
      collection: env.chromaCollection,
      message: 'Chroma reachable'
    };
  } catch (error) {
    return {
      reachable: false,
      url: env.chromaUrl,
      collection: env.chromaCollection,
      message: error.message
    };
  }
};

export const getSystemStatus = async () => {
  const database = getDatabaseStatus();
  const chroma = await getChromaStatus();
  const ai = await getAiProviderStatus();

  return {
    ok: database.connected && chroma.reachable && ai.configured && ai.reachable,
    services: {
      ai,
      mongodb: database,
      chroma
    }
  };
};
