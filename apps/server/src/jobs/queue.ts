import { Queue, Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { env } from '../config/env';
import { logger } from '../utils/logger';

const connection = new IORedis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
});

export const processingQueue = new Queue('file-processing', { connection });
export const tileQueue = new Queue('tile-generation', { connection });

export interface ProcessUploadJobData {
  uploadId: string;
  filePath: string;
  fileType: string;
  documentType: string | null;
  villageName: string | null;
}

export async function enqueueProcessUpload(data: ProcessUploadJobData): Promise<void> {
  await processingQueue.add('process-upload', data, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
  });
  logger.info(`Enqueued processing job for upload ${data.uploadId}`);
}

export async function enqueueGenerateTiles(): Promise<void> {
  await tileQueue.add('generate-tiles', {}, {
    jobId: 'generate-tiles-singleton',
    removeOnComplete: true,
  });
}

export function createWorker<T>(
  queueName: string,
  processor: (job: Job<T>) => Promise<void>
): Worker<T> {
  return new Worker<T>(queueName, processor, {
    connection: new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null }),
    concurrency: 2,
  });
}
