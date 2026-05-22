import { writeFile, mkdir, unlink } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';

const UPLOAD_DIR = process.env.UPLOAD_DIR || join(process.cwd(), '..', '..', 'uploads');

export async function saveFile(buffer: Buffer, originalName: string): Promise<{ url: string; path: string }> {
  await mkdir(UPLOAD_DIR, { recursive: true });
  const ext = originalName.slice(originalName.lastIndexOf('.'));
  const filename = `${randomUUID()}${ext}`;
  const filepath = join(UPLOAD_DIR, filename);
  await writeFile(filepath, buffer);
  return { url: `/uploads/${filename}`, path: filepath };
}

export async function deleteFile(filepath: string): Promise<void> {
  try {
    await unlink(filepath);
  } catch { /* file may already be deleted */ }
}

export function getUploadDir(): string {
  return UPLOAD_DIR;
}
