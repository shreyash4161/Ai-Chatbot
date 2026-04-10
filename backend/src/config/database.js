import mongoose from 'mongoose';
import { env } from './env.js';

let lastDatabaseError = null;

const readyStateLabels = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting'
};

export const connectDatabase = async () => {
  mongoose.set('strictQuery', true);

  if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
    return mongoose.connection;
  }

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 5000
    });
    lastDatabaseError = null;
  } catch (error) {
    lastDatabaseError = error;
    throw error;
  }

  return mongoose.connection;
};

export const getDatabaseStatus = () => ({
  state: readyStateLabels[mongoose.connection.readyState] ?? 'unknown',
  connected: mongoose.connection.readyState === 1,
  uriConfigured: Boolean(env.mongoUri),
  lastError: lastDatabaseError?.message ?? null
});
