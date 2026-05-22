import { Queue } from 'bullmq';
import redis from './redis';

export const conversionQueue = new Queue('conversions', {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: { age: 3600 },
    removeOnFail: { age: 86400 },
  },
});

export interface ConversionJobData {
  conversionId: string;
  toolSlug: string;
  inputFileUrl: string;
  inputFileName: string;
  inputMimeType: string;
  options?: Record<string, unknown>;
}

