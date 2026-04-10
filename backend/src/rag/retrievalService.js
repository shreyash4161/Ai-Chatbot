import { embedTexts } from '../services/aiProviders.js';
import { getChromaCollection } from './chromaClient.js';

const MAX_RELEVANCE_DISTANCE = 250;

export const retrieveRelevantChunks = async (query, limit = 4) => {
  const [embedding] = await embedTexts([query]);
  const collection = await getChromaCollection();
  const response = await collection.query({
    queryEmbeddings: [embedding],
    nResults: limit
  });

  const documents = response.documents?.[0] ?? [];
  const metadatas = response.metadatas?.[0] ?? [];
  const distances = response.distances?.[0] ?? [];

  return documents
    .map((content, index) => ({
      content,
      metadata: metadatas[index],
      score: distances[index]
    }))
    .filter((chunk) => typeof chunk.score !== 'number' || chunk.score <= MAX_RELEVANCE_DISTANCE);
};
