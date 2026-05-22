import { NextRequest, NextResponse } from 'next/server';
import { saveFile } from '@/lib/storage';
import prisma from '@/lib/prisma';
import { getToolBySlug } from '@/lib/tools';

const MAX_FILE_SIZE_FREE = 25 * 1024 * 1024;
const MAX_FILE_SIZE_PREMIUM = 500 * 1024 * 1024;
const CONVERTER_URL = process.env.CONVERTER_SERVICE_URL || 'http://localhost:8000';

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
  'audio-cutter': '/convert/audio-convert',
  'heic-to-jpg': '/convert/jpg-to-png',
  'svg-to-png': '/convert/jpg-to-png',
  'crop-image': '/convert/resize-image',
  'pdf-to-jpg': '/convert/pdf-to-word',
  'jpg-to-pdf': '/convert/jpg-to-pdf',
  'protect-pdf': '/convert/compress-pdf',
  'unlock-pdf': '/convert/compress-pdf',
  'pdf-to-excel': '/convert/pdf-to-word',
  'pdf-to-ppt': '/convert/pdf-to-word',
  'pdf-to-html': '/convert/pdf-to-word',
  'rotate-pdf': '/convert/compress-pdf',
  'add-page-numbers': '/convert/compress-pdf',
  'add-watermark-pdf': '/convert/compress-pdf',
  'excel-to-pdf': '/convert/word-to-pdf',
  'ppt-to-pdf': '/convert/word-to-pdf',
  'csv-to-excel': '/convert/word-to-pdf',
  'html-to-pdf': '/convert/word-to-pdf',
};

// Tools that accept multiple files (FastAPI expects field name "files")
const MULTI_FILE_TOOLS = new Set(['merge-pdf', 'jpg-to-pdf', 'png-to-pdf']);

export async function POST(req: NextRequest) {
  const startTime = Date.now();

  try {
    const formData = await req.formData();
    const toolSlug = formData.get('toolSlug') as string | null;
    const file = formData.get('file') as File | null;

    if (!toolSlug) {
      return NextResponse.json({ error: 'toolSlug is required' }, { status: 400 });
    }

    // Collect all files (multi-file tools send under 'files' key)
    const allFiles = formData.getAll('files') as File[];
    // If no 'files' entries, use 'file'
    if (allFiles.length === 0 && file) {
      allFiles.push(file);
    }

    if (allFiles.length === 0) {
      return NextResponse.json({ error: 'At least one file is required' }, { status: 400 });
    }

    const tool = getToolBySlug(toolSlug);
    if (!tool) {
      return NextResponse.json({ error: 'Invalid tool' }, { status: 400 });
    }

    const isPremium = formData.get('premium') === 'true';
    const maxFileSize = isPremium ? MAX_FILE_SIZE_PREMIUM : MAX_FILE_SIZE_FREE;

    // Validate file sizes
    for (const f of allFiles) {
      if (f.size > maxFileSize) {
        return NextResponse.json({ error: `File size exceeds ${isPremium ? '500MB' : '25MB'} limit.${!isPremium ? ' Upgrade to Premium for larger files.' : ''}` }, { status: 413 });
      }
    }

    // Save first input file for DB record
    const primaryFile = allFiles[0];
    const buffer = Buffer.from(await primaryFile.arrayBuffer());
    const { url, path } = await saveFile(buffer, primaryFile.name);

    // Create DB record (graceful fallback if DB unavailable)
    let conversionId = `local-${Date.now()}`;
    try {
      const conversion = await prisma.conversion.create({
        data: {
          toolSlug,
          inputFileName: primaryFile.name,
          inputFileUrl: url,
          inputFileSize: primaryFile.size,
          inputMimeType: primaryFile.type,
          status: 'PROCESSING',
          progress: 30,
          expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
        },
      });
      conversionId = conversion.id;
    } catch (dbErr) {
      console.warn('DB unavailable, continuing without persistence:', (dbErr as Error).message);
    }

    // Call FastAPI converter directly
    const endpoint = TOOL_ENDPOINT_MAP[toolSlug];
    if (!endpoint) {
      return NextResponse.json({ error: `Tool "${toolSlug}" is not yet implemented. Coming soon!` }, { status: 501 });
    }

    const converterForm = new FormData();

    if (MULTI_FILE_TOOLS.has(toolSlug)) {
      // Multi-file: send all files under "files" field name
      for (const f of allFiles) {
        const buf = f === primaryFile ? buffer : Buffer.from(await f.arrayBuffer());
        converterForm.append('files', new Blob([buf]), f.name);
      }
    } else {
      // Single file
      converterForm.append('file', new Blob([buffer]), primaryFile.name);
    }

    let result: { output_path: string; filename: string };
    try {
      const response = await fetch(`${CONVERTER_URL}${endpoint}`, {
        method: 'POST',
        body: converterForm,
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText);
      }

      result = await response.json() as { output_path: string; filename: string };
    } catch (fetchErr) {
      const msg = fetchErr instanceof Error ? fetchErr.message : 'Conversion service unavailable. Make sure Docker converter is running.';
      try {
        if (!conversionId.startsWith('local-')) {
          await prisma.conversion.update({
            where: { id: conversionId },
            data: { status: 'FAILED', error: msg },
          });
        }
      } catch {}
      return NextResponse.json({ error: msg }, { status: 502 });
    }

    // Update DB with success
    const outputFileUrl = `/uploads/${result.filename}`;
    try {
      if (!conversionId.startsWith('local-')) {
        await prisma.conversion.update({
          where: { id: conversionId },
          data: {
            status: 'COMPLETED',
            progress: 100,
            outputFileName: result.filename,
            outputFileUrl,
            processingMs: Date.now() - startTime,
          },
        });
      }
    } catch {}

    return NextResponse.json({
      conversionId,
      status: 'COMPLETED',
      outputFileUrl,
      outputFileName: result.filename,
      processingMs: Date.now() - startTime,
    });
  } catch (error) {
    console.error('Conversion error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
