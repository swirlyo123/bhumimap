import path from 'path';
import fs from 'fs';
import { env } from './env';

export const UPLOAD_DIR = path.resolve(env.UPLOAD_DIR);

export function ensureUploadDir(): void {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

export function getUploadPath(filename: string): string {
  return path.join(UPLOAD_DIR, filename);
}
