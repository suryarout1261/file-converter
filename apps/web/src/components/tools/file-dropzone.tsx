'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, Loader2, CheckCircle2, Download, Crown, AlertTriangle, Plus } from 'lucide-react';
import { cn, formatFileSize } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { addActivity, isMultiFileTool, getMaxFiles, MULTI_FILE_TOOLS } from '@/lib/activity';
import Link from 'next/link';

interface FileDropzoneProps {
  accept: Record<string, string[]>;
  maxSize?: number;
  toolSlug: string;
  toolTitle?: string;
  isAiTool?: boolean;
  onConversionComplete?: (downloadUrl: string) => void;
}

interface UploadedFile {
  file: File;
  preview?: string;
}

export function FileDropzone({ accept, toolSlug, toolTitle, isAiTool = false, onConversionComplete }: FileDropzoneProps) {
  const { user, incrementConversion, canUseFeature, getMaxFileSize } = useAuth();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'done' | 'error' | 'limit-reached' | 'premium-required'>('idle');
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [processingTime, setProcessingTime] = useState<number | null>(null);

  const maxSize = getMaxFileSize();
  const isPremium = user?.plan === 'premium';
  const isMultiFile = isMultiFileTool(toolSlug);
  const maxFiles = getMaxFiles(toolSlug, !!isPremium);
  const multiFileConfig = MULTI_FILE_TOOLS[toolSlug];

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors?.[0]?.code === 'file-too-large') {
        setError(`File exceeds ${formatFileSize(maxSize)} limit. ${!isPremium ? 'Upgrade to Premium for 500MB uploads.' : ''}`);
        setStatus('error');
        return;
      }
    }

    if (isAiTool && !canUseFeature('ai')) {
      setStatus('premium-required');
      return;
    }

    if (isMultiFile) {
      setFiles(prev => {
        const combined = [...prev, ...acceptedFiles.map(file => ({ file }))];
        if (combined.length > maxFiles) {
          setError(`Maximum ${maxFiles} ${multiFileConfig?.label || 'files'} allowed.${!isPremium ? ' Upgrade to Premium for unlimited.' : ''}`);
          return combined.slice(0, maxFiles);
        }
        setError(null);
        return combined;
      });
    } else {
      setFiles(acceptedFiles.slice(0, 1).map(file => ({ file })));
    }
    setStatus('idle');
    setDownloadUrl(null);
    setProcessingTime(null);
  }, [maxSize, isPremium, isAiTool, isMultiFile, maxFiles, multiFileConfig, canUseFeature]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: isMultiFile,
    noClick: false,
    noKeyboard: false,
  });

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setStatus('idle');
    setError(null);
  };

  const handleConvert = async () => {
    if (!files.length) return;

    if (user && !isPremium) {
      const allowed = incrementConversion();
      if (!allowed) {
        setStatus('limit-reached');
        return;
      }
    }

    setStatus('uploading');
    setProgress(20);

    try {
      const formData = new FormData();
      // For multi-file tools, send all files under 'files' key
      if (isMultiFile && files.length > 0) {
        files.forEach((f) => formData.append('files', f.file));
      } else {
        formData.append('file', files[0].file);
      }
      formData.append('toolSlug', toolSlug);
      if (isPremium) formData.append('premium', 'true');

      setProgress(40);
      setStatus('processing');

      const res = await fetch('/api/convert', { method: 'POST', body: formData });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Conversion failed');
      }

      if (data.status === 'COMPLETED' && data.outputFileName) {
        setProgress(100);
        setStatus('done');
        const dlUrl = `/api/download/${data.outputFileName}`;
        setDownloadUrl(dlUrl);
        setProcessingTime(data.processingMs || null);
        onConversionComplete?.(dlUrl);
        // Track activity
        addActivity({
          toolSlug,
          toolTitle: toolTitle || toolSlug,
          fileCount: files.length,
          status: 'completed',
        });
        return;
      }

      const { conversionId } = data;
      if (!conversionId) throw new Error('No conversion ID returned');

      const poll = async () => {
        const statusRes = await fetch(`/api/jobs/${conversionId}`);
        const jobData = await statusRes.json();

        if (jobData.status === 'COMPLETED') {
          setProgress(100);
          setStatus('done');
          const filename = jobData.outputFileUrl?.split('/').pop();
          const dlUrl = filename ? `/api/download/${filename}` : jobData.outputFileUrl;
          setDownloadUrl(dlUrl);
          setProcessingTime(jobData.processingMs || null);
          onConversionComplete?.(dlUrl);
          addActivity({
            toolSlug,
            toolTitle: toolTitle || toolSlug,
            fileCount: files.length,
            status: 'completed',
          });
        } else if (jobData.status === 'FAILED') {
          throw new Error(jobData.error || 'Conversion failed');
        } else {
          setProgress(Math.min(90, (jobData.progress || 40) + 10));
          setTimeout(poll, 1500);
        }
      };

      await poll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setStatus('error');
      addActivity({
        toolSlug,
        toolTitle: toolTitle || toolSlug,
        fileCount: files.length,
        status: 'failed',
      });
    }
  };

  const reset = () => {
    setFiles([]);
    setStatus('idle');
    setProgress(0);
    setDownloadUrl(null);
    setError(null);
    setProcessingTime(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Premium Required Gate */}
      {status === 'premium-required' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl border-2 border-brand-gold/30 bg-brand-gold/5 p-10 text-center">
          <Crown className="h-12 w-12 text-brand-gold mx-auto mb-4" />
          <h3 className="text-lg font-bold font-display mb-2">Premium Feature</h3>
          <p className="text-muted-foreground mb-6">AI-powered tools are available exclusively for Premium users. Upgrade to unlock unlimited AI features.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/checkout"><Button variant="gold" size="lg">Upgrade to Premium</Button></Link>
            <Button variant="outline" onClick={reset}>Go Back</Button>
          </div>
        </motion.div>
      )}

      {/* Daily Limit Reached */}
      {status === 'limit-reached' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl border-2 border-orange-500/30 bg-orange-500/5 p-10 text-center">
          <AlertTriangle className="h-12 w-12 text-orange-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold font-display mb-2">Daily Limit Reached</h3>
          <p className="text-muted-foreground mb-2">You&apos;ve used all {user?.maxConversions} free conversions today.</p>
          <p className="text-sm text-muted-foreground mb-6">Upgrade to Premium for unlimited conversions, batch processing, and 500MB file uploads.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/checkout"><Button variant="gold" size="lg">Upgrade to Premium</Button></Link>
            <Button variant="outline" onClick={reset}>Try Tomorrow</Button>
          </div>
        </motion.div>
      )}

      {/* Dropzone */}
      {status !== 'premium-required' && status !== 'limit-reached' && files.length === 0 && (
        <div
          {...getRootProps()}
          className={cn(
            'relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 transition-all duration-300 cursor-pointer',
            isDragActive
              ? 'border-brand-sapphire bg-brand-sapphire/5 scale-[1.02]'
              : 'border-border hover:border-brand-gold/50 hover:bg-brand-gold/[0.02]'
          )}
        >
          <input {...getInputProps()} />
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-sapphire/10 mb-4">
            <Upload className="h-8 w-8 text-brand-sapphire" />
          </div>
          <p className="font-semibold text-sm">
            {isMultiFile
              ? `Drop your ${multiFileConfig?.label || 'files'} here or click to browse`
              : 'Drop your file here or click to browse'}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Max size: {formatFileSize(maxSize)}
            {isMultiFile && ` • Up to ${isPremium ? 'unlimited' : maxFiles} ${multiFileConfig?.label || 'files'}`}
          </p>
          {!isPremium && user && (
            <p className="mt-1 text-xs text-muted-foreground">
              {user.conversionsToday}/{user.maxConversions} conversions used today
            </p>
          )}
          {isPremium && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-gold/10 border border-brand-gold/20 px-3 py-1 text-xs font-medium text-brand-gold">
              <Crown className="h-3 w-3" /> Premium: Unlimited conversions • 500MB • No file limits
            </div>
          )}
        </div>
      )}

      {/* File Preview + Actions */}
      <AnimatePresence>
        {status !== 'premium-required' && status !== 'limit-reached' && files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* File list */}
            <div className={cn('space-y-2', files.length > 5 && 'max-h-64 overflow-y-auto pr-1')}>
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                  <div className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-lg shrink-0',
                    status === 'done' ? 'bg-green-500/10' : 'bg-brand-indigo/10'
                  )}>
                    {status === 'done' ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    ) : (
                      <File className="h-5 w-5 text-brand-indigo" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{f.file.name}</p>
                    <p className="text-xs text-muted-foreground">{formatFileSize(f.file.size)}</p>
                  </div>
                  {status === 'idle' && (
                    <button onClick={() => removeFile(i)} className="text-muted-foreground hover:text-foreground shrink-0">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add more files button for multi-file tools */}
            {isMultiFile && status === 'idle' && files.length < maxFiles && (
              <div
                {...getRootProps()}
                className="flex items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed border-border hover:border-brand-gold/50 p-3 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <input {...getInputProps()} />
                <Plus className="h-4 w-4" />
                Add more {multiFileConfig?.label || 'files'} ({files.length}/{isPremium ? '∞' : maxFiles})
              </div>
            )}

            {/* File count summary for multi-file */}
            {isMultiFile && files.length > 1 && (
              <p className="text-xs text-muted-foreground text-center">
                {files.length} {multiFileConfig?.label || 'files'} selected
                {processingTime && ` • Processed in ${(processingTime / 1000).toFixed(1)}s`}
              </p>
            )}

            {/* Single file timing */}
            {!isMultiFile && processingTime && status === 'done' && (
              <p className="text-xs text-muted-foreground text-center">Converted in {(processingTime / 1000).toFixed(1)}s</p>
            )}

            {/* Progress */}
            {(status === 'uploading' || status === 'processing') && (
              <div className="space-y-2">
                <Progress value={progress} />
                <p className="text-xs text-muted-foreground text-center">
                  {status === 'uploading' ? `Uploading ${files.length} file${files.length > 1 ? 's' : ''}...` : `Converting${files.length > 1 ? ` ${files.length} files` : ''}... This may take a few seconds.`}
                  {isPremium && ' (Priority processing)'}
                </p>
              </div>
            )}

            {/* Success */}
            {status === 'done' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-lg bg-green-500/10 border border-green-500/20 p-4 text-center"
              >
                <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <p className="text-sm font-medium text-green-700 dark:text-green-400">Conversion complete!</p>
              </motion.div>
            )}

            {/* Error */}
            {status === 'error' && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-4">
                <p className="text-sm text-red-600 dark:text-red-400 font-medium">Conversion failed</p>
                <p className="text-xs text-red-500 mt-1">{error}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              {status === 'idle' && (
                <Button variant="gold" size="lg" className="w-full" onClick={handleConvert}>
                  {isMultiFile && files.length > 1 ? `Convert ${files.length} Files` : 'Convert Now'}
                </Button>
              )}
              {(status === 'uploading' || status === 'processing') && (
                <Button variant="gold" size="lg" className="w-full" disabled>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Converting...
                </Button>
              )}
              {status === 'done' && downloadUrl && (
                <Button variant="sapphire" size="lg" className="w-full" asChild>
                  <a href={downloadUrl} download>
                    <Download className="mr-2 h-4 w-4" /> Download Converted File
                  </a>
                </Button>
              )}
              {(status === 'done' || status === 'error') && (
                <Button variant="outline" size="lg" onClick={reset}>
                  Convert Another
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
