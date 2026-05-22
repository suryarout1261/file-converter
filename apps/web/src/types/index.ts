export interface ConversionResponse {
  conversionId: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

export interface JobStatusResponse {
  id: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  progress: number;
  outputFileName?: string;
  outputFileUrl?: string;
  outputFileSize?: number;
  error?: string;
  processingMs?: number;
}

export interface UserPlan {
  maxFileSize: number;
  dailyLimit: number;
  hasAiTools: boolean;
  hasBatchProcessing: boolean;
  hasAds: boolean;
  priority: number;
}

export const FREE_PLAN: UserPlan = {
  maxFileSize: 25 * 1024 * 1024,
  dailyLimit: 10,
  hasAiTools: false,
  hasBatchProcessing: false,
  hasAds: true,
  priority: 1,
};

export const PREMIUM_PLAN: UserPlan = {
  maxFileSize: 500 * 1024 * 1024,
  dailyLimit: Infinity,
  hasAiTools: true,
  hasBatchProcessing: true,
  hasAds: false,
  priority: 10,
};

