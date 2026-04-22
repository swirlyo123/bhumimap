import pdfParse from 'pdf-parse';
import fs from 'fs';
import { logger } from '../utils/logger';

export async function extractPdfText(filePath: string): Promise<string> {
  const buffer = fs.readFileSync(filePath);
  try {
    const data = await pdfParse(buffer);
    logger.info(`Extracted ${data.numpages} pages, ${data.text.length} chars from PDF`);
    return data.text;
  } catch (err) {
    logger.error('PDF extraction failed', err);
    throw new Error(`Failed to extract text from PDF: ${err}`);
  }
}
