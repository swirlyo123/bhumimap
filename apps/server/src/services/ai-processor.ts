import Anthropic from '@anthropic-ai/sdk';
import fs from 'fs';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import { ExtractedData, ProcessingLogEntry } from '@bhumimap/shared';

const anthropic = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });

const EXTRACTION_SYSTEM_PROMPT = `You are an expert land records data extraction system for Karnataka, India.
You understand RTC (Record of Rights, Tenancy and Crops), mutation registers,
encumbrance certificates, sale deeds, khata extracts, and survey maps.

You will receive content from scanned/digital land record documents.
Extract ALL available data into the exact JSON structure below.

IMPORTANT RULES:
- Extract data EXACTLY as written in the document (Kannada transliterations included)
- For survey numbers, preserve the full format (e.g., "123/4A" or "Sy.No.45/2")
- Convert all area measurements: provide in acres, guntas, AND sqft where possible
- 1 acre = 40 guntas = 43,560 sqft
- If data is partially legible, extract what you can and set confidence lower
- If the document contains MULTIPLE parcels/entries, return an array
- For geometry/boundaries: if the document has a map/sketch, describe the shape and
  neighboring survey numbers so we can geocode later
- Identify the document type from content

Return ONLY valid JSON, no other text. Use this exact structure:

{
  "documentType": "RTC | MutationRegister | EncumbranceCertificate | SaleDeed | KhataExtract | SurveyMap | Other",
  "extractionConfidence": 0.0,
  "parcels": [
    {
      "surveyNumber": "string",
      "subDivision": null,
      "village": "string",
      "hobli": null,
      "taluk": "Devanahalli",
      "district": "Bangalore Urban",
      "ownerName": null,
      "ownerFatherName": null,
      "ownerAddress": null,
      "ownershipType": null,
      "totalAreaAcres": null,
      "totalAreaGuntas": null,
      "totalAreaSqft": null,
      "landType": null,
      "landUse": null,
      "soilType": null,
      "assessmentNumber": null,
      "phaniNumber": null,
      "annualRent": null,
      "cess": null,
      "guidanceValue": null,
      "encumbrances": [],
      "mutations": [],
      "boundaryDescription": { "north": null, "south": null, "east": null, "west": null },
      "neighboringSurveyNumbers": [],
      "notes": ""
    }
  ]
}`;

export async function extractFromPdf(
  filePath: string,
  pdfText: string,
  log: (entry: Omit<ProcessingLogEntry, 'timestamp'>) => void
): Promise<ExtractedData> {
  log({ step: 'claude-extraction', message: 'Sending PDF text to Claude API for extraction', level: 'info' });

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: EXTRACTION_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Extract all land record data from this document text:\n\n${pdfText.slice(0, 15000)}`,
      },
    ],
  });

  const content = response.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type from Claude');

  log({ step: 'claude-extraction', message: 'Received extraction response from Claude', level: 'success' });

  return parseClaudeResponse(content.text);
}

export async function extractFromImage(
  filePath: string,
  log: (entry: Omit<ProcessingLogEntry, 'timestamp'>) => void
): Promise<ExtractedData> {
  log({ step: 'claude-vision', message: 'Sending image to Claude Vision API', level: 'info' });

  const imageBuffer = fs.readFileSync(filePath);
  const base64Data = imageBuffer.toString('base64');
  const ext = filePath.split('.').pop()?.toLowerCase() ?? 'jpeg';
  type ImageMediaType = 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp';
  const mediaTypeMap: Record<string, ImageMediaType> = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    tiff: 'image/webp',
    tif: 'image/webp',
  };
  const mediaType: ImageMediaType = mediaTypeMap[ext] ?? 'image/jpeg';

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: EXTRACTION_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: mediaType,
              data: base64Data,
            },
          },
          {
            type: 'text',
            text: 'Extract all land record data from this document image. Follow the system instructions for the exact JSON format.',
          },
        ],
      },
    ],
  });

  const content = response.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type from Claude');

  log({ step: 'claude-vision', message: 'Received vision extraction response from Claude', level: 'success' });

  return parseClaudeResponse(content.text);
}

function parseClaudeResponse(text: string): ExtractedData {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found in Claude response');

  const parsed = JSON.parse(jsonMatch[0]) as ExtractedData;
  if (!parsed.parcels || !Array.isArray(parsed.parcels)) {
    throw new Error('Invalid extraction response: missing parcels array');
  }
  return parsed;
}

export async function extractFromJson(
  content: string,
  log: (entry: Omit<ProcessingLogEntry, 'timestamp'>) => void
): Promise<ExtractedData> {
  log({ step: 'json-parse', message: 'Parsing JSON file directly', level: 'info' });
  const data = JSON.parse(content) as ExtractedData;
  log({ step: 'json-parse', message: `Parsed ${data.parcels?.length ?? 0} parcels from JSON`, level: 'success' });
  return data;
}

export async function extractFromCsv(
  content: string,
  log: (entry: Omit<ProcessingLogEntry, 'timestamp'>) => void
): Promise<ExtractedData> {
  log({ step: 'csv-parse', message: 'Sending CSV to Claude for structured extraction', level: 'info' });

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: EXTRACTION_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Extract land record data from this CSV file:\n\n${content.slice(0, 10000)}`,
      },
    ],
  });

  const msgContent = response.content[0];
  if (msgContent.type !== 'text') throw new Error('Unexpected response type from Claude');

  log({ step: 'csv-parse', message: 'CSV extraction complete', level: 'success' });
  return parseClaudeResponse(msgContent.text);
}
