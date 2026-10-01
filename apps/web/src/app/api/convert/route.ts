import { NextRequest, NextResponse } from 'next/server';
import { saveFile, saveOutputFile } from '@/lib/storage';
import prisma from '@/lib/prisma';
import { getToolBySlug } from '@/lib/tools';
import { processConversion } from '@/lib/converters';

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB free for everyone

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
    if (allFiles.length === 0 && file) {
      allFiles.push(file);
    }

    if (allFiles.length === 0) {
      return NextResponse.json({ error: 'At least one file is required' }, { status: 400 });
    }

    const tool = getToolBySlug(toolSlug);
    if (!tool) {
      return NextResponse.json({ error: 'Invalid tool selected' }, { status: 400 });
    }

    // Validate file sizes
    for (const f of allFiles) {
      if (f.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: 'File size exceeds 500MB limit.' }, { status: 413 });
      }
    }

    // Read all files into memory buffers
    const filesWithBuffers = await Promise.all(
      allFiles.map(async f => ({
        name: f.name,
        buffer: Buffer.from(await f.arrayBuffer()),
      }))
    );

    // Primary file for record keeping
    const primaryFile = allFiles[0];
    const { url: inputUrl } = await saveFile(filesWithBuffers[0].buffer, primaryFile.name);

    // Create DB record (graceful fallback if DB unavailable)
    let conversionId = `local-${Date.now()}`;
    try {
      const conversion = await prisma.conversion.create({
        data: {
          toolSlug,
          inputFileName: primaryFile.name,
          inputFileUrl: inputUrl,
          inputFileSize: primaryFile.size,
          inputMimeType: primaryFile.type,
          status: 'PROCESSING',
          progress: 50,
          expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
        },
      });
      conversionId = conversion.id;
    } catch (dbErr) {
      console.warn('DB unavailable, continuing without persistence:', (dbErr as Error).message);
    }

    // Parse optional tool configuration parameters
    let toolOptions: any = {};
    try {
      const rawOptions = formData.get('toolOptions');
      if (rawOptions && typeof rawOptions === 'string') {
        toolOptions = JSON.parse(rawOptions);
      }
    } catch {}

    // Execute native conversion for the tool
    const conversionResult = await processConversion({
      toolSlug,
      files: filesWithBuffers,
      options: toolOptions,
    });

    // Save output file to storage
    const { url: outputFileUrl, filename: outputFileName } = await saveOutputFile(
      conversionResult.buffer,
      conversionResult.filename
    );

    const processingMs = Date.now() - startTime;
    const totalInputSize = allFiles.reduce((acc, f) => acc + f.size, 0);
    const outputFileSize = conversionResult.buffer.length;

    // Update DB record with completed status
    try {
      if (!conversionId.startsWith('local-')) {
        await prisma.conversion.update({
          where: { id: conversionId },
          data: {
            status: 'COMPLETED',
            progress: 100,
            outputFileName,
            outputFileUrl,
            processingMs,
          },
        });
      }
    } catch {}

    return NextResponse.json({
      conversionId,
      status: 'COMPLETED',
      outputFileUrl,
      outputFileName,
      inputFileSize: totalInputSize,
      outputFileSize,
      processingMs,
      message: 'Conversion completed successfully with file2file365',
    });
  } catch (error) {
    console.error('Conversion error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal conversion error' },
      { status: 500 }
    );
  }
}

