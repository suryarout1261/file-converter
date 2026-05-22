import { Worker } from 'bullmq';
import Redis from 'ioredis';
import { processConversion } from './processors/convert';

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const worker = new Worker('conversions', processConversion, {
  connection,
  concurrency: 5,
  limiter: { max: 10, duration: 1000 },
});

worker.on('completed', (job) => {
  console.log(`✅ Job ${job.id} completed for ${job.data.toolSlug}`);
});

worker.on('failed', (job, err) => {
  console.error(`❌ Job ${job?.id} failed:`, err.message);
});

worker.on('ready', () => {
  console.log('🚀 SHIVARKAA Worker ready and listening for jobs...');
});

process.on('SIGTERM', async () => {
  await worker.close();
  process.exit(0);
});

