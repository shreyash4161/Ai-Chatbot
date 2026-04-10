import fs from 'fs/promises';
import path from 'path';
import pdf from 'pdf-parse';
import { env } from '../config/env.js';
import { DocumentRecord } from '../models/Document.js';
import { embedTexts } from '../services/aiProviders.js';
import { getChromaCollection } from './chromaClient.js';
import { AppError } from '../utils/errors.js';

const chunkText = (text, chunkSize = 850, overlap = 150) => {
  const normalized = text.replace(/\s+/g, ' ').trim();
  const chunks = [];

  for (let index = 0; index < normalized.length; index += chunkSize - overlap) {
    chunks.push(normalized.slice(index, index + chunkSize));
  }

  return chunks.filter(Boolean);
};

const parseUploadedDocument = async (filePath, mimeType) => {
  const fileBuffer = await fs.readFile(filePath);

  if (mimeType === 'application/pdf') {
    const document = await pdf(fileBuffer);
    return document.text;
  }

  return fileBuffer.toString('utf8');
};

export const ingestDocument = async (file) => {
  if (!file) {
    throw new AppError(400, 'No document uploaded');
  }

  const sourcePath = path.resolve(file.path);
  const content = await parseUploadedDocument(sourcePath, file.mimetype);
  const chunks = chunkText(content);

  if (!chunks.length) {
    throw new AppError(400, 'The uploaded document did not contain readable text');
  }

  const embeddings = await embedTexts(chunks);
  const collection = await getChromaCollection();

  const ids = chunks.map((_, index) => `${file.filename}-${index}`);

  await collection.upsert({
    ids,
    embeddings,
    documents: chunks,
    metadatas: chunks.map((_, index) => ({
      source: file.originalname,
      chunkIndex: index,
      savedPath: sourcePath
    }))
  });

  await DocumentRecord.create({
    originalName: file.originalname,
    storedName: file.filename,
    savedPath: sourcePath,
    mimeType: file.mimetype,
    chunkCount: chunks.length
  });

  return {
    fileName: file.originalname,
    chunkCount: chunks.length,
    savedPath: path.relative(process.cwd(), sourcePath),
    collection: env.chromaCollection
  };
};
