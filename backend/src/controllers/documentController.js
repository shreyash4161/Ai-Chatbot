import { DocumentRecord } from '../models/Document.js';
import { ingestDocument } from '../rag/documentIngestionService.js';

export const uploadDocument = async (request, response) => {
  const document = await ingestDocument(request.file);
  response.status(201).json(document);
};

export const listDocuments = async (_request, response) => {
  const documents = await DocumentRecord.find().sort({ createdAt: -1 }).lean();

  response.json(
    documents.map((document) => ({
      id: document._id,
      name: document.originalName,
      chunkCount: document.chunkCount
    }))
  );
};
