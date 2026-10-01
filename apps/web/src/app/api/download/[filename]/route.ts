import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { join, basename } from 'path';
import { existsSync } from 'fs';
import { getUploadDir, sanitizeFilename } from '@/lib/storage';

const MIME_MAP: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.doc': 'application/msword',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.xls': 'application/vnd.ms-excel',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.zip': 'application/zip',
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const rawParams = await params;
    const rawFilename = rawParams?.filename || '';
    const decoded = decodeURIComponent(rawFilename);

    // Prevent directory traversal attacks
    const safeBase = basename(decoded);
    const sanitized = sanitizeFilename(safeBase);

    const uploadDir = getUploadDir();
    let filepath = join(uploadDir, sanitized);

    // Fallback search in case file was saved under safeBase or sanitized
    if (!existsSync(filepath)) {
      const altFilepath = join(uploadDir, safeBase);
      if (existsSync(altFilepath)) {
        filepath = altFilepath;
      } else {
        // Check root uploads directory as well
        const rootUploads = join(process.cwd(), '..', '..', 'uploads', sanitized);
        if (existsSync(rootUploads)) {
          filepath = rootUploads;
        } else {
          console.warn(`File not found at: ${filepath} (searched for "${decoded}")`);
          return NextResponse.json({ error: 'File not found or expired' }, { status: 404 });
        }
      }
    }

    const fileBuffer = await readFile(filepath);
    const ext = sanitized.includes('.') ? sanitized.slice(sanitized.lastIndexOf('.')).toLowerCase() : '';
    const contentType = MIME_MAP[ext] || 'application/octet-stream';
    const downloadName = safeBase || sanitized;
    const encodedDownloadName = encodeURIComponent(downloadName);

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${downloadName.replace(/["\r\n]/g, '_')}"; filename*=UTF-8''${encodedDownloadName}`,
        'Content-Length': fileBuffer.length.toString(),
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (error) {
    console.error('Download error:', error);
    return NextResponse.json({ error: 'Download failed' }, { status: 500 });
  }
}


