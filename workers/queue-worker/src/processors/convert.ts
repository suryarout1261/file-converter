import { Job } from 'bullmq';
import { PrismaClient } from '@prisma/client';
import { createReadStream } from 'fs';
import { stat } from 'fs/promises';

const prisma = new PrismaClient();
const CONVERTER_URL = process.env.CONVERTER_SERVICE_URL || 'http://localhost:8000';

interface ConversionJobData {
  conversionId: string;
  toolSlug: string;
  inputFileUrl: string;
  inputFileName: string;
  inputMimeType: string;
  options?: Record<string, unknown>;
}

const TOOL_ENDPOINT_MAP: Record<string, string> = {
  'pdf-to-word': '/convert/pdf-to-word',
  'word-to-pdf': '/convert/word-to-pdf',
  'compress-pdf': '/convert/compress-pdf',
  'merge-pdf': '/convert/merge-pdf',
  'split-pdf': '/convert/split-pdf',
  'ocr-pdf': '/convert/ocr-pdf',
  'jpg-to-png': '/convert/jpg-to-png',
  'png-to-jpg': '/convert/png-to-jpg',
  'image-compressor': '/convert/compress-image',
  'remove-background': '/convert/remove-background',
  'resize-image': '/convert/resize-image',
  'webp-converter': '/convert/webp-convert',
  'mp4-to-mp3': '/convert/mp4-to-mp3',
  'video-compressor': '/convert/compress-video',
  'video-converter': '/convert/convert-video',
  'mp3-converter': '/convert/audio-convert',
};

export async function processConversion(job: Job<ConversionJobData>) {
  const { conversionId, toolSlug, inputFileUrl, inputFileName } = job.data;
  const startTime = Date.now();

  try {
    // Update status to processing
    await prisma.conversion.update({
      where: { id: conversionId },
      data: { status: 'PROCESSING', progress: 10 },
    });

    await job.updateProgress(10);

    const endpoint = TOOL_ENDPOINT_MAP[toolSlug];
    if (!endpoint) throw new Error(`No endpoint for tool: ${toolSlug}`);

    // Build FormData and send to converter service
    const { FormData, File: FormFile } = await import('node-fetch');
    const fileBuffer = await import('fs').then(fs => fs.readFileSync(inputFileUrl));
    const formData = new FormData();

    // node-fetch v3 FormData
    const blob = new Blob([fileBuffer]);
    formData.set('file', blob, inputFileName);

    await job.updateProgress(30);

    const response = await fetch(`${CONVERTER_URL}${endpoint}`, {
      method: 'POST',
      body: formData as any,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Converter error: ${error}`);
    }

    const result = await response.json() as { output_path: string; filename: string };

    await job.updateProgress(80);

    // Get output file size
    const fileStat = await stat(result.output_path);

    // Update DB with result
    await prisma.conversion.update({
      where: { id: conversionId },
      data: {
        status: 'COMPLETED',
        progress: 100,
        outputFileName: result.filename,
        outputFileUrl: `/uploads/${result.filename}`,
        outputFileSize: fileStat.size,
        processingMs: Date.now() - startTime,
      },
    });

    await job.updateProgress(100);
    return { success: true, outputPath: result.output_path };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';

    await prisma.conversion.update({
      where: { id: conversionId },
      data: { status: 'FAILED', error: message, processingMs: Date.now() - startTime },
    });

    throw error;
  }
}

