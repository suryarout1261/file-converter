'use client';

export interface ActivityRecord {
  id: string;
  toolSlug: string;
  toolTitle: string;
  fileCount: number;
  timestamp: string;
  status: 'completed' | 'failed';
}

const STORAGE_KEY = 'shivarkaa_activity';
const MAX_RECORDS = 50;

export function getActivity(): ActivityRecord[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function addActivity(record: Omit<ActivityRecord, 'id' | 'timestamp'>): void {
  const activity = getActivity();
  activity.unshift({
    ...record,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
  });
  // Keep only last MAX_RECORDS
  localStorage.setItem(STORAGE_KEY, JSON.stringify(activity.slice(0, MAX_RECORDS)));
}

export function clearActivity(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function formatRelativeTime(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(isoString).toLocaleDateString();
}

// Tool-specific multi-file limits
export const MULTI_FILE_TOOLS: Record<string, { freeMax: number; premiumMax: number; label: string }> = {
  'jpg-to-pdf': { freeMax: 30, premiumMax: 999, label: 'images' },
  'png-to-pdf': { freeMax: 30, premiumMax: 999, label: 'images' },
  'merge-pdf': { freeMax: 5, premiumMax: 999, label: 'PDFs' },
  'image-compressor': { freeMax: 10, premiumMax: 999, label: 'images' },
  'merge-presentations': { freeMax: 5, premiumMax: 999, label: 'presentations' },
  'merge-spreadsheets': { freeMax: 5, premiumMax: 999, label: 'spreadsheets' },
};

export function isMultiFileTool(toolSlug: string): boolean {
  return toolSlug in MULTI_FILE_TOOLS;
}

export function getMaxFiles(toolSlug: string, isPremium: boolean): number {
  const config = MULTI_FILE_TOOLS[toolSlug];
  if (!config) return 1;
  return isPremium ? config.premiumMax : config.freeMax;
}

