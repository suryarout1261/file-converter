import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function getFileExtension(filename: string): string {
  return filename.slice(filename.lastIndexOf('.')).toLowerCase();
}

export const SITE = {
  name: 'file2file365',
  displayName: 'file2file365',
  domain: 'file2file365.com',
  company: 'file2file365',
  url: process.env.NEXT_PUBLIC_APP_URL || 'https://file2file365.com',
  contactEmail: 'suryaprasadrout1261@gmail.com',
  description: 'Free online file conversion and document utility platform. Convert PDF, images, audio, video, documents, and spreadsheets instantly on file2file365.com.',
  tagline: 'No sign in, no premium, all handled by ads.',
};


