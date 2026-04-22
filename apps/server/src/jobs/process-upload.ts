import { Job } from 'bullmq';
import fs from 'fs';
import path from 'path';
import { prisma } from '../config/database';
import { createWorker, ProcessUploadJobData } from './queue';
import { extractFromPdf, extractFromImage, extractFromJson, extractFromCsv } from '../services/ai-processor';
import { extractPdfText } from '../services/pdf-extractor';
import { saveExtractedParcels } from '../services/parcel-service';
import { logger } from '../utils/logger';
import { ProcessingLogEntry } from '@bhumimap/shared';

function makeLogger(uploadId: string, logs: ProcessingLogEntry[]) {
  return (entry: Omit<ProcessingLogEntry, 'timestamp'>) => {
    const logEntry: ProcessingLogEntry = { ...entry, timestamp: new Date().toISOString() };
    logs.push(logEntry);
    logger.info(`[Upload ${uploadId}] ${entry.step}: ${entry.message}`);
  };
}

export const processUploadWorker = createWorker<ProcessUploadJobData>(
  'file-processing',
  async (job: Job<ProcessUploadJobData>) => {
    const { uploadId, filePath, fileType } = job.data;
    const logs: ProcessingLogEntry[] = [];
    const log = makeLogger(uploadId, logs);

    await prisma.upload.update({
      where: { id: uploadId },
      data: { status: 'processing', processingLog: logs as never },
    });

    try {
      log({ step: 'start', message: `Processing file: ${path.basename(filePath)}`, level: 'info' });

      let extractedData;
      const ext = path.extname(filePath).toLowerCase();

      if (fileType === 'application/pdf' || ext === '.pdf') {
        log({ step: 'pdf-extract', message: 'Extracting text from PDF', level: 'info' });
        const pdfText = await extractPdfText(filePath);
        log({ step: 'pdf-extract', message: `Extracted ${pdfText.length} characters`, level: 'success' });
        extractedData = await extractFromPdf(filePath, pdfText, log);
      } else if (['.png', '.jpg', '.jpeg', '.tiff', '.tif'].includes(ext)) {
        extractedData = await extractFromImage(filePath, log);
      } else if (ext === '.json') {
        const content = fs.readFileSync(filePath, 'utf-8');
        extractedData = await extractFromJson(content, log);
      } else if (ext === '.csv') {
        const content = fs.readFileSync(filePath, 'utf-8');
        extractedData = await extractFromCsv(content, log);
      } else {
        throw new Error(`Unsupported file type: ${ext}`);
      }

      log({
        step: 'extraction-complete',
        message: `Extracted ${extractedData.parcels.length} parcel(s) with confidence ${extractedData.extractionConfidence}`,
        level: 'success',
      });

      await prisma.upload.update({
        where: { id: uploadId },
        data: {
          status: 'completed',
          extractedData: extractedData as never,
          processingLog: logs as never,
          processedAt: new Date(),
        },
      });

      log({ step: 'done', message: 'Processing complete. Awaiting admin review.', level: 'success' });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      log({ step: 'error', message: `Processing failed: ${message}`, level: 'error' });

      await prisma.upload.update({
        where: { id: uploadId },
        data: {
          status: 'failed',
          errorMessage: message,
          processingLog: logs as never,
        },
      });

      throw err;
    }
  }
);

export async function approveUpload(uploadId: string): Promise<{ created: number; updated: number }> {
  const upload = await prisma.upload.findUniqueOrThrow({ where: { id: uploadId } });

  if (!upload.extractedData) throw new Error('No extracted data to approve');

  const data = upload.extractedData as { parcels: never[]; extractionConfidence: number };
  const { created, updated } = await saveExtractedParcels(
    data.parcels,
    uploadId,
    data.extractionConfidence ?? 0.8
  );

  await prisma.upload.update({
    where: { id: uploadId },
    data: { parcelsCreated: created, parcelsUpdated: updated },
  });

  return { created, updated };
}
