import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import chatRoutes from './routes/chatRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import memoryRoutes from './routes/memoryRoutes.js';
import systemRoutes from './routes/systemRoutes.js';
import { getSystemStatus } from './services/systemStatusService.js';
import { errorHandler, notFoundHandler } from './utils/errors.js';

export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || origin === 'null') {
          callback(null, true);
          return;
        }

        if (env.clientOrigins.includes(origin)) {
          callback(null, true);
          return;
        }

        callback(new Error(`Origin ${origin} is not allowed by CORS`));
      },
      credentials: true
    })
  );
  app.use(express.json({ limit: '4mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', async (_request, response) => {
    const status = await getSystemStatus();

    response.json({
      ok: status.ok,
      service: 'jarwis-backend',
      timestamp: new Date().toISOString(),
      services: status.services
    });
  });

  app.use('/api', chatRoutes);
  app.use('/api', documentRoutes);
  app.use('/api', memoryRoutes);
  app.use('/api', systemRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
