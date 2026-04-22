import './config/env';
import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import { ensureUploadDir } from './config/storage';
import { errorHandler } from './middleware/errorHandler';
import { logger } from './utils/logger';
import parcelsRouter from './routes/parcels';
import uploadRouter from './routes/upload';
import tilesRouter from './routes/tiles';
import statsRouter from './routes/stats';
import { processUploadWorker } from './jobs/process-upload';

async function main() {
  ensureUploadDir();
  await connectDatabase();

  const app = express();

  app.use(cors({ origin: '*' }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

  app.use('/api/parcels', parcelsRouter);
  app.use('/api/uploads', uploadRouter);
  app.use('/api/tiles', tilesRouter);
  app.use('/api/stats', statsRouter);

  app.use(errorHandler);

  const server = app.listen(env.PORT, () => {
    logger.info(`BhumiMap server running on port ${env.PORT}`);
  });

  processUploadWorker.on('completed', (job) => {
    logger.info(`Job ${job.id} completed`);
  });

  processUploadWorker.on('failed', (job, err) => {
    logger.error(`Job ${job?.id} failed: ${err.message}`);
  });

  const shutdown = async () => {
    logger.info('Shutting down...');
    server.close();
    await processUploadWorker.close();
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  logger.error('Startup failed', err);
  process.exit(1);
});
