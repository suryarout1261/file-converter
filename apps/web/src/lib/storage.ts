import { writeFile, mkdir, unlink } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';
import { existsSync } from 'fs';

function resolveUploadDir(): string {
  if (process.env.UPLOAD_DIR) return process.env.UPLOAD_DIR;
  const localDir = join(process.cwd(), 'uploads');
  return localDir;
}

const UPLOAD_DIR = resolveUploadDir();

export function sanitizeFilename(name: string): string {
  const parts = name.split('.');
  const ext = parts.length > 1 ? `.${parts.pop()}` : '';
  const base = parts.join('.');
  const cleanBase = base
    .replace(/[^\w.-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `${cleanBase || 'converted_file'}${ext}`;
}

export async function saveFile(buffer: Buffer, originalName: string): Promise<{ url: string; path: string; filename: string }> {
  await mkdir(UPLOAD_DIR, { recursive: true });
  const ext = originalName.includes('.') ? originalName.slice(originalName.lastIndexOf('.')) : '';
  const cleanExt = ext.replace(/[^\w.]/g, '');
  const filename = `${randomUUID()}${cleanExt}`;
  const filepath = join(UPLOAD_DIR, filename);
  await writeFile(filepath, buffer);
  return { url: `/uploads/${filename}`, path: filepath, filename };
}

export async function saveOutputFile(buffer: Buffer, outputFilename: string): Promise<{ url: string; path: string; filename: string }> {
  await mkdir(UPLOAD_DIR, { recursive: true });
  const safeFilename = sanitizeFilename(outputFilename);
  const filepath = join(UPLOAD_DIR, safeFilename);
  await writeFile(filepath, buffer);
  return { url: `/uploads/${safeFilename}`, path: filepath, filename: safeFilename };
}

export async function deleteFile(filepath: string): Promise<void> {
  try {
    await unlink(filepath);
  } catch { /* file may already be deleted */ }
}

export function getUploadDir(): string {
  return UPLOAD_DIR;
}


