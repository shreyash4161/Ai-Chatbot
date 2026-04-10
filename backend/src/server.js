import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';

const start = async () => {
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`JARWIS backend listening on port ${env.port}`);
  });

  try {
    await connectDatabase();
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed. JARWIS will run in degraded mode.', error.message);
  }
};

start().catch((error) => {
  console.error('Failed to start JARWIS backend', error);
  process.exit(1);
});
