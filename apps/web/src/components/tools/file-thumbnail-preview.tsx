'use client';

import React, { useEffect, useState } from 'react';
import { FileText, Image as ImageIcon, Music, Video, FileSpreadsheet, Presentation, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PDFDocument } from 'pdf-lib';

interface FileThumbnailPreviewProps {
  file: File;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function FileThumbnailPreview({ file, className, size = 'md' }: FileThumbnailPreviewProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pdfPageCount, setPdfPageCount] = useState<number | null>(null);
  const [loadError, setLoadError] = useState(false);

  const ext = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')).toLowerCase() : '';
  const isImage = ['.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif', '.bmp', '.heic'].includes(ext) || file.type.startsWith('image/');
  const isPdf = ext === '.pdf' || file.type === 'application/pdf';
  const isSpreadsheet = ['.xlsx', '.xls', '.csv'].includes(ext);
  const isPresentation = ['.pptx', '.ppt'].includes(ext);
  const isWord = ['.docx', '.doc', '.rtf', '.txt'].includes(ext);
  const isAudio = file.type.startsWith('audio/') || ['.mp3', '.wav', '.ogg', '.m4a', '.flac', '.aac'].includes(ext);
  const isVideo = file.type.startsWith('video/') || ['.mp4', '.avi', '.mkv', '.mov', '.webm'].includes(ext);

  useEffect(() => {
    let url: string | null = null;
    let isMounted = true;

    try {
      url = URL.createObjectURL(file);
      setPreviewUrl(url);

      if (isPdf) {
        // Asynchronously load PDF metadata to get page count
        file.arrayBuffer().then(buf => {
          if (!isMounted) return;
          PDFDocument.load(buf, { ignoreEncryption: true })
            .then(doc => {
              if (isMounted) {
                setPdfPageCount(doc.getPageCount());
              }
            })
            .catch(() => {
              // Ignore encrypted/parsing warning
            });
        }).catch(() => {});
      }
    } catch {
      setLoadError(true);
    }

    return () => {
      isMounted = false;
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [file, isPdf]);

  // IMAGE PREVIEW
  if (isImage && previewUrl && !loadError) {
    return (
      <div className={cn('relative overflow-hidden rounded-xl bg-muted/40 border border-border/70 flex items-center justify-center select-none', className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewUrl}
          alt={file.name}
          className="w-full h-full object-cover object-center"
          onError={() => setLoadError(true)}
        />
      </div>
    );
  }

  // PDF FIRST PAGE PREVIEW
  if (isPdf && previewUrl) {
    return (
      <div className={cn('relative overflow-hidden rounded-xl bg-slate-900/5 dark:bg-slate-900/40 border border-border/80 flex flex-col items-center justify-center select-none group', className)}>
        {/* Render PDF page in an iframe with pointer-events-none */}
        <iframe
          src={`${previewUrl}#page=1&toolbar=0&navpanes=0&scrollbar=0&statusbar=0&view=FitH`}
          title={`Preview of ${file.name}`}
          className="w-full h-full pointer-events-none border-0 absolute inset-0 bg-white"
        />

        {/* Semi-transparent protective layer with Page 1 indicator */}
        <div className="absolute inset-0 bg-transparent group-hover:bg-black/10 transition-colors pointer-events-none" />

        {/* Page count pill */}
        <div className="absolute bottom-1.5 right-1.5 z-10 px-1.5 py-0.5 rounded-md bg-black/75 text-[10px] font-semibold text-white tracking-wide shadow-sm">
          {pdfPageCount ? `1 / ${pdfPageCount}p` : 'Page 1'}
        </div>
      </div>
    );
  }

  // SPREADSHEET ICON
  if (isSpreadsheet) {
    return (
      <div className={cn('rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex flex-col items-center justify-center select-none', className)}>
        <FileSpreadsheet className="h-6 w-6 mb-0.5" />
        <span className="text-[10px] font-bold uppercase">{ext.replace('.', '') || 'XLS'}</span>
      </div>
    );
  }

  // PRESENTATION ICON
  if (isPresentation) {
    return (
      <div className={cn('rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex flex-col items-center justify-center select-none', className)}>
        <Presentation className="h-6 w-6 mb-0.5" />
        <span className="text-[10px] font-bold uppercase">{ext.replace('.', '') || 'PPT'}</span>
      </div>
    );
  }

  // AUDIO ICON
  if (isAudio) {
    return (
      <div className={cn('rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 flex flex-col items-center justify-center select-none', className)}>
        <Music className="h-6 w-6 mb-0.5" />
        <span className="text-[10px] font-bold uppercase">{ext.replace('.', '') || 'AUDIO'}</span>
      </div>
    );
  }

  // VIDEO ICON
  if (isVideo) {
    return (
      <div className={cn('rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex flex-col items-center justify-center select-none', className)}>
        <Video className="h-6 w-6 mb-0.5" />
        <span className="text-[10px] font-bold uppercase">{ext.replace('.', '') || 'VIDEO'}</span>
      </div>
    );
  }

  // GENERIC / WORD / TEXT
  return (
    <div className={cn('rounded-xl bg-brand-sapphire/10 text-brand-sapphire border border-brand-sapphire/20 flex flex-col items-center justify-center select-none', className)}>
      <FileText className="h-6 w-6 mb-0.5" />
      <span className="text-[10px] font-bold uppercase">{ext.replace('.', '') || 'DOC'}</span>
    </div>
  );
}
