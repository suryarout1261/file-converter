'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Upload,
  File as FileIcon,
  X,
  Loader2,
  CheckCircle2,
  Download,
  Plus,
  Sparkles,
  ShieldCheck,
  GripVertical,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  LayoutGrid,
  List,
  ArrowRight,
  TrendingDown,
} from 'lucide-react';
import { cn, formatFileSize } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { addActivity, isMultiFileTool, getMaxFiles, MULTI_FILE_TOOLS } from '@/lib/activity';
import { AdBanner } from '@/components/ads/ad-banner';
import { ToolOptionsPanel, type ToolOptions } from './tool-options-panel';
import { FileThumbnailPreview } from './file-thumbnail-preview';

interface FileDropzoneProps {
  accept: Record<string, string[]>;
  maxSize?: number;
  toolSlug: string;
  toolTitle?: string;
  isAiTool?: boolean;
  onConversionComplete?: (downloadUrl: string) => void;
}

interface UploadedFile {
  id: string;
  file: File;
}

export function FileDropzone({
  accept,
  toolSlug,
  toolTitle,
  isAiTool = false,
  onConversionComplete,
}: FileDropzoneProps) {
  const { incrementConversion, getMaxFileSize } = useAuth();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'done' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [stageText, setStageText] = useState<string>('');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadFilename, setDownloadFilename] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [processingTime, setProcessingTime] = useState<number | null>(null);
  const [sizeStats, setSizeStats] = useState<{ before: number; after: number } | null>(null);

  // Layout View mode for multiple files: 'grid' (default for JPG to PDF / PDF Merger) or 'list'
  const isMultiFile = isMultiFileTool(toolSlug);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(
    toolSlug === 'merge-pdf' || toolSlug === 'jpg-to-pdf' ? 'grid' : 'list'
  );

  // Drag-and-drop reordering state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Tool Specific Options
  const [toolOptions, setToolOptions] = useState<ToolOptions>({
    splitMode: 'all',
    pageRange: '',
    splitInterval: 1,
    rotationAngle: 90,
    rotatePages: 'all',
    compressionLevel: 'recommended',
    watermarkText: 'CONFIDENTIAL',
    watermarkOpacity: 0.35,
    watermarkPosition: 'center',
    pageNumberPosition: 'bottom-center',
    pageNumberFormat: 'page-x-of-y',
    targetWidth: 1920,
    targetHeight: 1080,
    maintainAspectRatio: true,
    aspectRatioPreset: '1:1',
  });

  const maxSize = getMaxFileSize();
  const maxFiles = getMaxFiles(toolSlug);
  const multiFileConfig = MULTI_FILE_TOOLS[toolSlug];

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      if (rejectedFiles.length > 0) {
        const rejection = rejectedFiles[0];
        if (rejection.errors?.[0]?.code === 'file-too-large') {
          setError(`File exceeds ${formatFileSize(maxSize)} limit.`);
          setStatus('error');
          return;
        }
      }

      if (isMultiFile) {
        setFiles(prev => {
          const newEntries: UploadedFile[] = acceptedFiles.map(f => ({
            id: `${f.name}-${Date.now()}-${Math.random()}`,
            file: f,
          }));
          const combined = [...prev, ...newEntries];
          if (combined.length > maxFiles) {
            setError(`Maximum ${maxFiles} ${multiFileConfig?.label || 'files'} allowed per batch.`);
            return combined.slice(0, maxFiles);
          }
          setError(null);
          return combined;
        });
      } else {
        const single = acceptedFiles.slice(0, 1).map(f => ({
          id: `${f.name}-${Date.now()}`,
          file: f,
        }));
        setFiles(single);
      }
      setStatus('idle');
      setDownloadUrl(null);
      setProcessingTime(null);
    },
    [maxSize, isMultiFile, maxFiles, multiFileConfig]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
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

  // Reorder functions
  const moveFile = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= files.length) return;
    setFiles(prev => {
      const copy = [...prev];
      const [item] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, item);
      return copy;
    });
  };

  // HTML5 Drag Events for reordering
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== targetIndex) {
      moveFile(draggedIndex, targetIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleConvert = async () => {
    if (!files.length) return;

    incrementConversion();
    setStatus('uploading');
    setError(null);

    const stagesByTool: Record<string, { pct: number; label: string }[]> = {
      'pdf-to-excel': [
        { pct: 15, label: 'Uploading PDF spreadsheet...' },
        { pct: 35, label: 'Analyzing document geometry & table structures...' },
        { pct: 60, label: 'Detecting table boundaries and column alignment...' },
        { pct: 80, label: 'Extracting cells and formatting data types (currencies, numbers, percentages)...' },
        { pct: 92, label: 'Validating spreadsheet and auto-fitting columns...' },
      ],
      'pdf-to-word': [
        { pct: 15, label: 'Uploading PDF document...' },
        { pct: 35, label: 'Analyzing document layout and typography...' },
        { pct: 65, label: 'Reconstructing headings, multi-columns, and editable tables...' },
        { pct: 85, label: 'Positioning embedded images and layout sections...' },
        { pct: 92, label: 'Compiling and validating editable DOCX package...' },
      ],
      'pdf-to-ppt': [
        { pct: 15, label: 'Uploading PDF presentation...' },
        { pct: 40, label: 'Analyzing slides and vector graphics...' },
        { pct: 65, label: 'Extracting text blocks and rendering high-DPI visuals...' },
        { pct: 88, label: 'Generating OpenXML slides and slide master relationships...' },
        { pct: 94, label: 'Validating PowerPoint presentation...' },
      ],
      'compress-pdf': [
        { pct: 15, label: 'Uploading PDF document...' },
        { pct: 40, label: 'Scanning image XObjects and stream dictionaries...' },
        { pct: 70, label: 'Downsampling and recompressing images to target level...' },
        { pct: 90, label: 'Deflating content streams and compacting garbage objects...' },
        { pct: 95, label: 'Verifying compression ratio and document integrity...' },
      ],
      'compress-file': [
        { pct: 15, label: 'Analyzing input file format and structure...' },
        { pct: 45, label: 'Applying format-aware compression algorithm...' },
        { pct: 75, label: 'Optimizing media streams and recompressing payload...' },
        { pct: 92, label: 'Verifying compressed output integrity...' },
      ],
      'heic-to-jpg': [
        { pct: 20, label: 'Reading Apple HEIC container...' },
        { pct: 45, label: 'Decoding HEVC/h.265 image streams...' },
        { pct: 75, label: 'Transposing EXIF orientation and RGB color profile...' },
        { pct: 90, label: 'Encoding high-fidelity JPEG output...' },
      ],
      'ipynb-to-pdf': [
        { pct: 20, label: 'Parsing Jupyter notebook cells and outputs...' },
        { pct: 50, label: 'Rendering Markdown, syntax highlighted code, and DataFrames...' },
        { pct: 75, label: 'Compiling notebook HTML with Pygments and MathJax...' },
        { pct: 90, label: 'Printing vector PDF via Chromium rendering engine...' },
        { pct: 95, label: 'Validating generated PDF document...' },
      ],
    };

    const defaultStages = [
      { pct: 15, label: 'Uploading file...' },
      { pct: 45, label: 'Processing file with conversion engine...' },
      { pct: 75, label: 'Reconstructing file layout and formatting...' },
      { pct: 92, label: 'Validating output file...' },
    ];

    const stages = stagesByTool[toolSlug] || defaultStages;
    let stageIdx = 0;
    setProgress(stages[0].pct);
    setStageText(stages[0].label);

    const stageInterval = setInterval(() => {
      stageIdx++;
      if (stageIdx < stages.length) {
        setProgress(stages[stageIdx].pct);
        setStageText(stages[stageIdx].label);
        if (stageIdx === 1) {
          setStatus('processing');
        }
      }
    }, 600);

    try {
      const formData = new FormData();
      if (isMultiFile && files.length > 0) {
        files.forEach(f => formData.append('files', f.file));
      } else {
        formData.append('file', files[0].file);
      }
      formData.append('toolSlug', toolSlug);
      formData.append('toolOptions', JSON.stringify(toolOptions));

      const res = await fetch('/api/convert', { method: 'POST', body: formData });
      const data = await res.json();

      clearInterval(stageInterval);

      if (!res.ok) {
        throw new Error(data.error || 'Conversion failed');
      }

      if (data.status === 'COMPLETED' && data.outputFileName) {
        setProgress(100);
        setStageText('Conversion Complete!');
        setStatus('done');
        const dlUrl = `/api/download/${encodeURIComponent(data.outputFileName)}`;
        setDownloadUrl(dlUrl);
        setDownloadFilename(data.outputFileName);
        setProcessingTime(data.processingMs || null);
        if (data.inputFileSize && data.outputFileSize) {
          setSizeStats({ before: data.inputFileSize, after: data.outputFileSize });
        }
        onConversionComplete?.(dlUrl);

        addActivity({
          toolSlug,
          toolTitle: toolTitle || toolSlug,
          fileCount: files.length,
          status: 'completed',
        });
      } else {
        throw new Error(data.error || 'Conversion did not complete');
      }
    } catch (err) {
      clearInterval(stageInterval);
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
    setStageText('');
    setDownloadUrl(null);
    setDownloadFilename(null);
    setError(null);
    setProcessingTime(null);
    setSizeStats(null);
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Dropzone area */}
      {files.length === 0 && (
        <div
          {...getRootProps()}
          className={cn(
            'relative flex flex-col items-center justify-center rounded-3xl border-2 border-dashed p-10 sm:p-14 transition-all duration-300 cursor-pointer text-center bg-card/40 hover:bg-card/70',
            isDragActive
              ? 'border-brand-sapphire bg-brand-sapphire/10 scale-[1.01]'
              : 'border-border/80 hover:border-brand-gold/60 hover:shadow-lg'
          )}
        >
          <input {...getInputProps()} />
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-tr from-brand-sapphire/15 to-brand-gold/15 mb-5 border border-border">
            <Upload className="h-10 w-10 text-brand-sapphire" />
          </div>
          <h3 className="text-xl font-bold font-display text-foreground">
            {isMultiFile
              ? `Drop your ${multiFileConfig?.label || 'files'} here or click to browse`
              : 'Drop your file here or click to browse'}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-md">
            Fast, secure, and 100% free with no sign in required. Max file size: {formatFileSize(maxSize)}.
            {isMultiFile && ` Up to ${maxFiles} files in one batch. Drag preview cards to rearrange sequence.`}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/60 border border-border">
              <Sparkles className="h-3.5 w-3.5 text-brand-gold" /> No Sign In Required
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/60 border border-border">
              <ShieldCheck className="h-3.5 w-3.5 text-green-500" /> Free Forever (Ad Supported)
            </span>
          </div>
        </div>
      )}

      {/* File Preview + Action Panel */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-5 rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm"
          >
            {/* Header / Reorder Controls */}
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <div className="flex items-center gap-2">
                <FileIcon className="h-4 w-4 text-brand-sapphire" />
                <span className="text-sm font-bold text-foreground">
                  {isMultiFile ? `Files to Process (${files.length})` : 'Selected File'}
                </span>
              </div>

              {/* Multi-file Toolbar (View mode toggle + hint) */}
              {isMultiFile && status === 'idle' && files.length > 1 && (
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground hidden sm:flex items-center gap-1">
                    <GripVertical className="h-3.5 w-3.5 text-brand-gold" /> Drag cards to adjust order
                  </span>

                  <div className="flex items-center rounded-lg border border-border bg-muted/50 p-0.5">
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      className={cn(
                        'p-1.5 rounded-md text-xs font-medium transition-all',
                        viewMode === 'grid'
                          ? 'bg-background text-foreground shadow-xs'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                      title="Grid Card View (Visual preview)"
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      className={cn(
                        'p-1.5 rounded-md text-xs font-medium transition-all',
                        viewMode === 'list'
                          ? 'bg-background text-foreground shadow-xs'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                      title="List View"
                    >
                      <List className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 1. GRID CARD VIEW (Visual preview with 1st page PDF thumbnail & JPG images) */}
            {isMultiFile && viewMode === 'grid' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                {files.map((f, i) => {
                  const isDragging = draggedIndex === i;
                  const isOver = dragOverIndex === i;

                  return (
                    <div
                      key={f.id}
                      draggable={status === 'idle' && files.length > 1}
                      onDragStart={e => handleDragStart(e, i)}
                      onDragOver={e => handleDragOver(e, i)}
                      onDrop={e => handleDrop(e, i)}
                      onDragEnd={handleDragEnd}
                      className={cn(
                        'relative flex flex-col rounded-2xl border bg-background/60 p-3 transition-all cursor-grab active:cursor-grabbing group shadow-xs',
                        isOver && 'border-brand-gold bg-brand-gold/15 scale-[1.02] ring-2 ring-brand-gold',
                        isDragging && 'opacity-35 border-dashed',
                        !isOver && !isDragging && 'border-border/80 hover:border-brand-sapphire/60 hover:shadow-md'
                      )}
                    >
                      {/* Order Badge & Delete */}
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-brand-sapphire/15 text-brand-sapphire border border-brand-sapphire/20">
                          #{i + 1}
                        </span>

                        {status === 'idle' && (
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              removeFile(i);
                            }}
                            title="Remove File"
                            className="p-1 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-muted transition-colors"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Visual Thumbnail of 1st Page (PDF) or Image */}
                      <div className="w-full aspect-[4/3] mb-2.5">
                        <FileThumbnailPreview file={f.file} className="w-full h-full shadow-inner" />
                      </div>

                      {/* File Details */}
                      <p className="text-xs font-semibold truncate text-foreground text-center" title={f.file.name}>
                        {f.file.name}
                      </p>
                      <p className="text-[10px] text-muted-foreground text-center mt-0.5">
                        {formatFileSize(f.file.size)}
                      </p>

                      {/* Left/Right Reorder Buttons */}
                      {status === 'idle' && files.length > 1 && (
                        <div className="flex items-center justify-center gap-1.5 mt-2.5 pt-2 border-t border-border/50">
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              moveFile(i, i - 1);
                            }}
                            disabled={i === 0}
                            title="Move Earlier"
                            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-20 disabled:pointer-events-none"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </button>
                          <span className="text-[10px] text-muted-foreground">Order</span>
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              moveFile(i, i + 1);
                            }}
                            disabled={i === files.length - 1}
                            title="Move Later"
                            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-20 disabled:pointer-events-none"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* 2. LIST VIEW */}
            {(!isMultiFile || viewMode === 'list') && (
              <div className={cn('space-y-2.5', files.length > 5 && 'max-h-80 overflow-y-auto pr-1')}>
                {files.map((f, i) => {
                  const isDragging = draggedIndex === i;
                  const isOver = dragOverIndex === i;

                  return (
                    <div
                      key={f.id}
                      draggable={status === 'idle' && isMultiFile && files.length > 1}
                      onDragStart={e => handleDragStart(e, i)}
                      onDragOver={e => handleDragOver(e, i)}
                      onDrop={e => handleDrop(e, i)}
                      onDragEnd={handleDragEnd}
                      className={cn(
                        'flex items-center gap-3 rounded-2xl border bg-background/50 p-3 transition-all',
                        isOver && 'border-brand-gold bg-brand-gold/10 scale-[1.01]',
                        isDragging && 'opacity-40 border-dashed',
                        !isOver && !isDragging && 'border-border/80 hover:border-border'
                      )}
                    >
                      {/* Drag Handle & Order Badge for Multi-File */}
                      {isMultiFile && (
                        <div className="flex items-center gap-1.5 text-muted-foreground shrink-0">
                          {status === 'idle' && files.length > 1 && (
                            <div className="cursor-grab active:cursor-grabbing p-1 hover:text-foreground">
                              <GripVertical className="h-4 w-4" />
                            </div>
                          )}
                          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                            #{i + 1}
                          </span>
                        </div>
                      )}

                      {/* Visual Thumbnail Preview (1st Page PDF or Image) */}
                      <div className="h-12 w-12 shrink-0">
                        <FileThumbnailPreview file={f.file} className="w-full h-full" />
                      </div>

                      {/* Name & Size */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate text-foreground">{f.file.name}</p>
                        <p className="text-xs text-muted-foreground">{formatFileSize(f.file.size)}</p>
                      </div>

                      {/* Up/Down controls for mobile/accessibility */}
                      {isMultiFile && status === 'idle' && files.length > 1 && (
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveFile(i, i - 1)}
                            disabled={i === 0}
                            title="Move Up"
                            className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 disabled:pointer-events-none"
                          >
                            <ChevronUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveFile(i, i + 1)}
                            disabled={i === files.length - 1}
                            title="Move Down"
                            className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 disabled:pointer-events-none"
                          >
                            <ChevronDown className="h-4 w-4" />
                          </button>
                        </div>
                      )}

                      {/* Delete button */}
                      {status === 'idle' && (
                        <button
                          type="button"
                          onClick={() => removeFile(i)}
                          title="Remove File"
                          className="text-muted-foreground hover:text-red-500 p-1.5 rounded-lg hover:bg-muted shrink-0 transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Add more files button for multi-file tools */}
            {isMultiFile && status === 'idle' && files.length < maxFiles && (
              <div
                {...getRootProps()}
                className="flex items-center justify-center gap-2 w-full rounded-2xl border-2 border-dashed border-border hover:border-brand-gold/50 p-3.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer bg-background/30"
              >
                <input {...getInputProps()} />
                <Plus className="h-4 w-4 text-brand-gold" />
                Add more {multiFileConfig?.label || 'files'} ({files.length}/{maxFiles})
              </div>
            )}

            {/* Tool Options Configuration Panel */}
            {status === 'idle' && (
              <ToolOptionsPanel
                toolSlug={toolSlug}
                options={toolOptions}
                onChange={setToolOptions}
                files={files.map(f => f.file)}
              />
            )}

            {/* Progress Bar */}
            {(status === 'uploading' || status === 'processing') && (
              <div className="space-y-3 pt-2">
                <Progress value={progress} className="h-2.5 transition-all duration-300" />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-medium text-foreground/90 flex items-center gap-2">
                    <span className="inline-block w-2 h-2 rounded-full bg-brand-gold animate-pulse" />
                    {stageText || (status === 'uploading' ? 'Uploading file...' : 'Converting with file2file365 engine...')}
                  </span>
                  <span className="font-mono font-bold text-brand-gold">{progress}%</span>
                </div>
              </div>
            )}

            {/* Success Card */}
            {status === 'done' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl bg-green-500/10 border border-green-500/25 p-5 text-center space-y-3"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-green-500/20 text-green-600 dark:text-green-400 mb-1">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h4 className="text-base font-bold text-green-700 dark:text-green-300">
                  {toolSlug.includes('compress') ? 'Compression Complete!' : 'Conversion Complete!'}
                </h4>
                <p className="text-xs text-muted-foreground">
                  Your file is ready. Processed in {((processingTime || 400) / 1000).toFixed(2)}s.
                </p>

                {/* Before vs Actual File Size Comparison */}
                {sizeStats && (
                  <div className="mt-3 p-3.5 rounded-xl bg-background/90 border border-green-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-left shadow-xs">
                    <div className="flex items-center gap-4 w-full sm:w-auto justify-around sm:justify-start">
                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider block">
                          Before Size
                        </span>
                        <span className={cn(
                          'text-sm font-semibold',
                          sizeStats.before > sizeStats.after ? 'text-muted-foreground line-through opacity-80' : 'text-foreground'
                        )}>
                          {formatFileSize(sizeStats.before)}
                        </span>
                      </div>

                      <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />

                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider block">
                          Actual Size
                        </span>
                        <span className="text-sm font-bold text-green-600 dark:text-green-400">
                          {formatFileSize(sizeStats.after)}
                        </span>
                      </div>
                    </div>

                    {sizeStats.before > sizeStats.after ? (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-500/15 text-green-700 dark:text-green-300 font-bold text-xs border border-green-500/30">
                        <TrendingDown className="h-3.5 w-3.5" />
                        <span>
                          {Math.round(((sizeStats.before - sizeStats.after) / sizeStats.before) * 100)}% Reduced ({formatFileSize(sizeStats.before - sizeStats.after)} saved)
                        </span>
                      </div>
                    ) : (
                      <div className="text-xs font-medium text-muted-foreground px-2 py-1 rounded-md bg-muted/40">
                        100% Quality Preserved
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* Error Card */}
            {status === 'error' && (
              <div className="rounded-2xl bg-red-500/10 border border-red-500/20 p-4">
                <p className="text-sm text-red-600 dark:text-red-400 font-semibold">Conversion Error</p>
                <p className="text-xs text-red-500/90 mt-1">
                  {error || 'An unexpected error occurred during conversion.'}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {status === 'idle' && (
                <Button
                  variant="gold"
                  size="lg"
                  className="w-full text-base font-semibold py-6 shadow-md"
                  onClick={handleConvert}
                >
                  {isMultiFile && files.length > 1
                    ? `Convert ${files.length} Files Free`
                    : 'Convert File Free'}
                </Button>
              )}
              {(status === 'uploading' || status === 'processing') && (
                <Button variant="gold" size="lg" className="w-full text-base font-semibold py-6" disabled>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing file...
                </Button>
              )}
              {status === 'done' && downloadUrl && (
                <Button variant="sapphire" size="lg" className="w-full text-base font-semibold py-6 shadow-md" asChild>
                  <a href={downloadUrl} download={downloadFilename || 'converted_file'}>
                    <Download className="mr-2 h-5 w-5" /> Download Converted File
                  </a>
                </Button>
              )}
              {(status === 'done' || status === 'error') && (
                <Button variant="outline" size="lg" className="py-6 font-medium" onClick={reset}>
                  <RefreshCw className="mr-2 h-4 w-4" /> Convert Another File
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Embedded In-Feed Ad Unit */}
      <AdBanner format="in-feed" />
    </div>
  );
}
