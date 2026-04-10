import { ChromaClient } from 'chromadb';
import { env } from '../config/env.js';

const chromaEndpoint = new URL(env.chromaUrl);

const client = new ChromaClient({
  host: chromaEndpoint.hostname,
  port: Number.parseInt(chromaEndpoint.port || '8000', 10),
  ssl: chromaEndpoint.protocol === 'https:'
});

let collectionPromise;

export const getChromaCollection = async () => {
  if (!collectionPromise) {
    collectionPromise = client.getOrCreateCollection({
      name: env.chromaCollection,
      metadata: {
        description: 'JARWIS personal document memory'
      },
      embeddingFunction: null
    });
  }

  return collectionPromise;
};

export const getRawChromaClient = () => client;
