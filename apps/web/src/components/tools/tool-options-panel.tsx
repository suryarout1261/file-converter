'use client';

import React from 'react';
import {
  Scissors,
  RotateCw,
  Lock,
  Unlock,
  Stamp,
  Sliders,
  Maximize2,
  Crop,
  Layers,
  Sparkles,
  FileSpreadsheet,
  FileText,
  Eye,
  EyeOff,
  Hash,
  Music,
  Plus,
  Trash2,
  Volume2,
  Video,
  FileCode,
  ArrowLeftRight,
  Percent,
  Image as ImageIcon,
  Check,
  Move,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AudioSegmentOption {
  id: number;
  start: number;
  end: number;
}

export interface ToolOptions {
  // Video & Audio Converter Target Formats
  targetVideoFormat?: string;
  targetAudioFormat?: string;
  audioBitrate?: string;
  outputFormat?: string;

  // Audio Cutter & Multi-segment merger
  audioSegments?: AudioSegmentOption[];
  audioStartTime?: number;
  audioEndTime?: number;
  mergeCutSegments?: boolean;
  totalAudioDuration?: number;
  // Split PDF
  splitMode?: 'all' | 'range' | 'selected' | 'interval';
  pageRange?: string;
  splitInterval?: number;

  // OCR PDF & AI OCR
  ocrOutputFormat?: 'txt' | 'docx' | 'pdf';

  // Rotate PDF
  rotationAngle?: 90 | 180 | 270;
  rotatePages?: 'all' | 'odd' | 'even';

  // Compress PDF
  compressionLevel?: 'recommended' | 'extreme' | 'low';
  compressionPercent?: number;

  // Protect / Unlock PDF
  pdfPassword?: string;

  // Watermark PDF
  watermarkText?: string;
  watermarkOpacity?: number;
  watermarkPosition?: 'center' | 'header' | 'footer';
  watermarkColor?: string;

  // Page Numbers
  pageNumberPosition?: 'bottom-center' | 'bottom-right' | 'top-right';
  pageNumberFormat?: 'page-x-of-y' | 'x-of-y' | 'number-only';

  // Resize Image
  resizeMode?: 'dimensions' | 'percentage' | 'preset';
  targetWidth?: number;
  targetHeight?: number;
  originalWidth?: number;
  originalHeight?: number;
  resizePreset?: string;
  maintainAspectRatio?: boolean;
  scalePercent?: number;
  fitMode?: 'inside' | 'cover' | 'fill' | 'contain';
  imageQuality?: number;

  // Crop Image
  aspectRatioPreset?: 'free' | '1:1' | '16:9' | '9:16' | '4:3' | '3:4' | '3:2' | '2:3' | '5:4' | 'custom';
  cropAnchor?: 'center' | 'top' | 'bottom' | 'left' | 'right';
  cropWidthPercent?: number;
  cropHeightPercent?: number;
  cropXPercent?: number;
  cropYPercent?: number;

  // Extraction mode for doc/excel
  extractionMode?: 'standard' | 'table';
}

interface ToolOptionsPanelProps {
  toolSlug: string;
  options: ToolOptions;
  onChange: (options: ToolOptions) => void;
  files?: File[];
}

export function ToolOptionsPanel({ toolSlug, options, onChange, files }: ToolOptionsPanelProps) {
  const [showPassword, setShowPassword] = React.useState(false);

  const update = (patch: Partial<ToolOptions>) => {
    onChange({ ...options, ...patch });
  };

  switch (toolSlug) {
    // -------------------------------------------------------------
    // SPLIT PDF OPTIONS
    // -------------------------------------------------------------
    case 'split-pdf': {
      const mode = options.splitMode || 'all';
      return (
        <div className="rounded-2xl border border-border/80 bg-background/60 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Scissors className="h-4 w-4 text-brand-gold" />
            <span>Split PDF Settings</span>
          </div>

          {/* Mode Selector Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'all', label: 'Extract All', desc: 'Every page as PDF (ZIP)' },
              { id: 'range', label: 'Custom Ranges', desc: 'e.g. 1-3, 4-6' },
              { id: 'selected', label: 'Extract Pages', desc: 'e.g. 1, 3, 5' },
              { id: 'interval', label: 'Every N Pages', desc: 'Split in chunks' },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => update({ splitMode: tab.id as any })}
                className={cn(
                  'flex flex-col items-start p-3 rounded-xl border text-left transition-all',
                  mode === tab.id
                    ? 'border-brand-gold bg-brand-gold/10 text-foreground shadow-sm ring-1 ring-brand-gold'
                    : 'border-border/70 hover:border-border hover:bg-muted/40 text-muted-foreground'
                )}
              >
                <span className="text-xs font-bold text-foreground">{tab.label}</span>
                <span className="text-[10px] text-muted-foreground mt-0.5">{tab.desc}</span>
              </button>
            ))}
          </div>

          {/* Range Mode Input */}
          {mode === 'range' && (
            <div className="space-y-2 pt-1">
              <label className="text-xs font-semibold text-foreground flex items-center justify-between">
                <span>Page Ranges to extract:</span>
                <span className="text-[11px] text-muted-foreground font-normal">Example: 1-3, 4-6, 8-10</span>
              </label>
              <input
                type="text"
                value={options.pageRange || ''}
                onChange={e => update({ pageRange: e.target.value })}
                placeholder="1-2, 3-5"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-gold"
              />
              <p className="text-[11px] text-muted-foreground">
                Each range creates a separate PDF file. Multiple files are bundled in a single convenient ZIP.
              </p>
            </div>
          )}

          {/* Selected Pages Input */}
          {mode === 'selected' && (
            <div className="space-y-2 pt-1">
              <label className="text-xs font-semibold text-foreground flex items-center justify-between">
                <span>Specific Page Numbers:</span>
                <span className="text-[11px] text-muted-foreground font-normal">Example: 1, 3, 5</span>
              </label>
              <input
                type="text"
                value={options.pageRange || ''}
                onChange={e => update({ pageRange: e.target.value })}
                placeholder="1, 3, 5"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-gold"
              />
              <p className="text-[11px] text-muted-foreground">
                Selected pages will be extracted and merged into a single clean PDF.
              </p>
            </div>
          )}

          {/* Fixed Interval Input */}
          {mode === 'interval' && (
            <div className="space-y-2 pt-1">
              <label className="text-xs font-semibold text-foreground">Split Every N Pages:</label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={options.splitInterval || 1}
                  onChange={e => update({ splitInterval: Math.max(1, parseInt(e.target.value) || 1) })}
                  className="w-28 rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand-gold"
                />
                <span className="text-xs text-muted-foreground">pages per resulting document</span>
              </div>
            </div>
          )}
        </div>
      );
    }

    // -------------------------------------------------------------
    // ROTATE PDF OPTIONS
    // -------------------------------------------------------------
    case 'rotate-pdf': {
      const angle = options.rotationAngle || 90;
      const target = options.rotatePages || 'all';
      return (
        <div className="rounded-2xl border border-border/80 bg-background/60 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <RotateCw className="h-4 w-4 text-brand-sapphire" />
            <span>Rotation Settings</span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Rotation Direction & Angle:</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { angle: 90, label: '90° Clockwise', icon: '↻' },
                { angle: 180, label: '180° Half Turn', icon: '↕' },
                { angle: 270, label: '90° Counter-CW', icon: '↺' },
              ].map(item => (
                <button
                  key={item.angle}
                  type="button"
                  onClick={() => update({ rotationAngle: item.angle as any })}
                  className={cn(
                    'p-3 rounded-xl border text-center transition-all text-xs font-semibold flex items-center justify-center gap-1.5',
                    angle === item.angle
                      ? 'border-brand-sapphire bg-brand-sapphire/10 text-brand-sapphire ring-1 ring-brand-sapphire'
                      : 'border-border hover:bg-muted/40 text-muted-foreground'
                  )}
                >
                  <span className="text-base">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Apply to Pages:</label>
            <div className="flex gap-2">
              {[
                { id: 'all', label: 'All Pages' },
                { id: 'odd', label: 'Odd Pages Only' },
                { id: 'even', label: 'Even Pages Only' },
              ].map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update({ rotatePages: item.id as any })}
                  className={cn(
                    'px-3 py-1.5 rounded-lg border text-xs font-medium transition-all',
                    target === item.id
                      ? 'border-brand-sapphire bg-brand-sapphire/15 text-foreground'
                      : 'border-border text-muted-foreground hover:bg-muted/30'
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------
    // COMPRESS PDF / COMPRESS FILE / IMAGE COMPRESSOR / VIDEO COMPRESSOR
    // -------------------------------------------------------------
    case 'compress-pdf':
    case 'compress-file':
    case 'image-compressor':
    case 'video-compressor': {
      const percent = options.compressionPercent || 50;
      return (
        <div className="rounded-2xl border border-border/80 bg-background/60 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <Sliders className="h-4 w-4 text-brand-gold" />
              <span>Compression Strength</span>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-brand-gold/15 text-brand-gold border border-brand-gold/20">
              {percent}% Reduction
            </span>
          </div>

          {/* Quick presets */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { percent: 75, title: 'Strong (75%)', desc: 'Max space saved' },
              { percent: 50, title: 'Balanced (50%)', desc: 'Recommended' },
              { percent: 25, title: 'Light (25%)', desc: 'High visual quality' },
            ].map(item => (
              <button
                key={item.percent}
                type="button"
                onClick={() => update({ compressionPercent: item.percent, compressionLevel: item.percent === 75 ? 'extreme' : item.percent === 25 ? 'low' : 'recommended' })}
                className={cn(
                  'p-2.5 rounded-xl border text-left transition-all',
                  percent === item.percent
                    ? 'border-brand-gold bg-brand-gold/15 text-foreground shadow-xs ring-1 ring-brand-gold'
                    : 'border-border text-muted-foreground hover:bg-muted/40'
                )}
              >
                <span className="text-xs font-bold text-foreground block">{item.title}</span>
                <span className="text-[10px] text-muted-foreground">{item.desc}</span>
              </button>
            ))}
          </div>

          {/* Custom Percentage Slider */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
              <span>Low Compression (10%)</span>
              <span className="font-semibold text-foreground">{percent}%</span>
              <span>Max Compression (90%)</span>
            </div>
            <input
              type="range"
              min={10}
              max={90}
              step={5}
              value={percent}
              onChange={e => update({ compressionPercent: parseInt(e.target.value) })}
              className="w-full accent-brand-gold cursor-pointer"
            />
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------
    // PROTECT PDF
    // -------------------------------------------------------------
    case 'protect-pdf': {
      return (
        <div className="rounded-2xl border border-border/80 bg-background/60 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Lock className="h-4 w-4 text-red-500" />
            <span>Set PDF Password Protection</span>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={options.pdfPassword || ''}
              onChange={e => update({ pdfPassword: e.target.value })}
              placeholder="Enter password to encrypt PDF..."
              className="w-full rounded-xl border border-border bg-background pl-3.5 pr-10 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Anyone opening this PDF will be required to enter this password.
          </p>
        </div>
      );
    }

    // -------------------------------------------------------------
    // UNLOCK PDF
    // -------------------------------------------------------------
    case 'unlock-pdf': {
      return (
        <div className="rounded-2xl border border-border/80 bg-background/60 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Unlock className="h-4 w-4 text-green-500" />
            <span>PDF Password (Optional if unprotected)</span>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={options.pdfPassword || ''}
              onChange={e => update({ pdfPassword: e.target.value })}
              placeholder="Enter existing password if known..."
              className="w-full rounded-xl border border-border bg-background pl-3.5 pr-10 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------
    // ADD WATERMARK
    // -------------------------------------------------------------
    case 'add-watermark-pdf': {
      return (
        <div className="rounded-2xl border border-border/80 bg-background/60 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Stamp className="h-4 w-4 text-brand-gold" />
            <span>Watermark Customization</span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Watermark Text:</label>
            <input
              type="text"
              value={options.watermarkText ?? 'CONFIDENTIAL'}
              onChange={e => update({ watermarkText: e.target.value })}
              placeholder="e.g. CONFIDENTIAL, DRAFT, SAMPLE"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-gold"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Opacity: {Math.round((options.watermarkOpacity ?? 0.3) * 100)}%
              </label>
              <input
                type="range"
                min="0.1"
                max="0.9"
                step="0.05"
                value={options.watermarkOpacity ?? 0.3}
                onChange={e => update({ watermarkOpacity: parseFloat(e.target.value) })}
                className="w-full accent-brand-gold cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Position:</label>
              <select
                value={options.watermarkPosition || 'center'}
                onChange={e => update({ watermarkPosition: e.target.value as any })}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-brand-gold"
              >
                <option value="center">Diagonal Center (Full Page)</option>
                <option value="header">Header (Top Center)</option>
                <option value="footer">Footer (Bottom Center)</option>
              </select>
            </div>
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------
    // ADD PAGE NUMBERS
    // -------------------------------------------------------------
    case 'add-page-numbers': {
      const pos = options.pageNumberPosition || 'bottom-center';
      const fmt = options.pageNumberFormat || 'page-x-of-y';
      return (
        <div className="rounded-2xl border border-border/80 bg-background/60 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Hash className="h-4 w-4 text-brand-sapphire" />
            <span>Page Number Placement & Format</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground">Position:</label>
              <div className="space-y-1.5">
                {[
                  { id: 'bottom-center', label: 'Bottom Center' },
                  { id: 'bottom-right', label: 'Bottom Right' },
                  { id: 'top-right', label: 'Top Right' },
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => update({ pageNumberPosition: item.id as any })}
                    className={cn(
                      'w-full text-left px-3 py-2 rounded-lg border text-xs font-medium transition-all',
                      pos === item.id
                        ? 'border-brand-sapphire bg-brand-sapphire/15 text-foreground'
                        : 'border-border text-muted-foreground hover:bg-muted/30'
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground">Format:</label>
              <div className="space-y-1.5">
                {[
                  { id: 'page-x-of-y', label: 'Page 1 of 10' },
                  { id: 'x-of-y', label: '1 / 10' },
                  { id: 'number-only', label: '1 (Number only)' },
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => update({ pageNumberFormat: item.id as any })}
                    className={cn(
                      'w-full text-left px-3 py-2 rounded-lg border text-xs font-medium transition-all',
                      fmt === item.id
                        ? 'border-brand-sapphire bg-brand-sapphire/15 text-foreground'
                        : 'border-border text-muted-foreground hover:bg-muted/30'
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------
    // RESIZE IMAGE
    // -------------------------------------------------------------
    case 'resize-image': {
      return (
        <ResizeImagePanel
          options={options}
          onChange={onChange}
          file={files?.[0]}
        />
      );
    }

    // -------------------------------------------------------------
    // CROP IMAGE
    // -------------------------------------------------------------
    case 'crop-image': {
      return (
        <CropImagePanel
          options={options}
          onChange={onChange}
          file={files?.[0]}
        />
      );
    }

    // -------------------------------------------------------------
    // OCR PDF & AI OCR
    // -------------------------------------------------------------
    case 'ocr-pdf':
    case 'ai-ocr': {
      const format = options.ocrOutputFormat || 'txt';
      return (
        <div className="rounded-2xl border border-border/80 bg-background/60 p-5 space-y-3.5">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Sparkles className="h-4 w-4 text-brand-gold" />
            <span>OCR Extraction Settings</span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Output Format:</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'txt', label: 'Plain Text (.txt)', desc: 'Clean extracted text' },
                { id: 'docx', label: 'Word (.docx)', desc: 'Formatted document' },
                { id: 'pdf', label: 'Searchable PDF (.pdf)', desc: 'PDF with OCR layer' },
              ].map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update({ ocrOutputFormat: item.id as any })}
                  className={cn(
                    'p-3 rounded-xl border text-left transition-all',
                    format === item.id
                      ? 'border-brand-gold bg-brand-gold/15 text-foreground shadow-xs ring-1 ring-brand-gold'
                      : 'border-border text-muted-foreground hover:bg-muted/40'
                  )}
                >
                  <span className="text-xs font-bold text-foreground block">{item.label}</span>
                  <span className="text-[10px] text-muted-foreground">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Our AI OCR engine parses all text layers and typography, producing ready-to-use editable text.
          </p>
        </div>
      );
    }

    // -------------------------------------------------------------
    // VIDEO CONVERTER (Choose target video format)
    // -------------------------------------------------------------
    case 'video-converter': {
      const targetFmt = options.targetVideoFormat || options.outputFormat || 'mp4';
      const VIDEO_FORMATS = [
        { id: 'mp4', label: 'MP4', desc: 'Universal (H.264/AAC)', badge: 'Recommended' },
        { id: 'webm', label: 'WebM', desc: 'HTML5 Web Video (VP9)', badge: 'Web' },
        { id: 'mkv', label: 'MKV', desc: 'Matroska High Definition', badge: 'HD' },
        { id: 'avi', label: 'AVI', desc: 'Audio Video Interleave', badge: 'Classic' },
        { id: 'mov', label: 'MOV', desc: 'Apple QuickTime Format', badge: 'Apple' },
        { id: 'gif', label: 'GIF', desc: 'Animated Short Clip', badge: 'Animated' },
        { id: 'wmv', label: 'WMV', desc: 'Windows Media Video', badge: 'Windows' },
        { id: 'mp3', label: 'MP3', desc: 'Extract Audio Track', badge: 'Audio' },
      ];

      return (
        <div className="rounded-2xl border border-border/80 bg-background/60 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <Video className="h-4 w-4 text-brand-gold" />
              <span>Choose Target Video Format</span>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-brand-gold/15 text-brand-gold border border-brand-gold/20 uppercase">
              Converting to .{targetFmt}
            </span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Select Output Container / Format:</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {VIDEO_FORMATS.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update({ targetVideoFormat: item.id, outputFormat: item.id })}
                  className={cn(
                    'p-3 rounded-xl border text-left transition-all relative overflow-hidden',
                    targetFmt === item.id
                      ? 'border-brand-gold bg-brand-gold/15 text-foreground ring-1 ring-brand-gold shadow-xs'
                      : 'border-border text-muted-foreground hover:bg-muted/40'
                  )}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-foreground uppercase">.{item.id}</span>
                    <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded bg-muted/60 text-muted-foreground">
                      {item.badge}
                    </span>
                  </div>
                  <span className="text-[10px] text-muted-foreground block line-clamp-1">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------
    // MP3 / AUDIO CONVERTER (Choose target audio format & bitrate)
    // -------------------------------------------------------------
    case 'mp3-converter': {
      const targetFmt = options.targetAudioFormat || options.outputFormat || 'mp3';
      const bitrate = options.audioBitrate || '256k';

      const AUDIO_FORMATS = [
        { id: 'mp3', label: 'MP3', desc: 'Universal Audio (All Devices)', badge: 'Universal' },
        { id: 'wav', label: 'WAV', desc: 'Lossless Uncompressed PCM', badge: 'Lossless' },
        { id: 'aac', label: 'AAC', desc: 'High Definition Audio', badge: 'High-Res' },
        { id: 'flac', label: 'FLAC', desc: 'Lossless Studio Master', badge: 'Hi-Fi' },
        { id: 'm4a', label: 'M4A', desc: 'Apple Audio (AAC Container)', badge: 'Apple' },
        { id: 'ogg', label: 'OGG', desc: 'Vorbis Open-Source Audio', badge: 'Open' },
        { id: 'opus', label: 'OPUS', desc: 'Ultra-High Efficiency', badge: 'Voice/Music' },
        { id: 'wma', label: 'WMA', desc: 'Windows Media Audio', badge: 'Windows' },
      ];

      return (
        <div className="rounded-2xl border border-border/80 bg-background/60 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <Music className="h-4 w-4 text-brand-gold" />
              <span>Choose Target Audio Format</span>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-brand-gold/15 text-brand-gold border border-brand-gold/20 uppercase">
              Converting to .{targetFmt}
            </span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Select Output Format:</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {AUDIO_FORMATS.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update({ targetAudioFormat: item.id, outputFormat: item.id })}
                  className={cn(
                    'p-3 rounded-xl border text-left transition-all relative overflow-hidden',
                    targetFmt === item.id
                      ? 'border-brand-gold bg-brand-gold/15 text-foreground ring-1 ring-brand-gold shadow-xs'
                      : 'border-border text-muted-foreground hover:bg-muted/40'
                  )}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-foreground uppercase">.{item.id}</span>
                    <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded bg-muted/60 text-muted-foreground">
                      {item.badge}
                    </span>
                  </div>
                  <span className="text-[10px] text-muted-foreground block line-clamp-1">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Audio Bitrate / Quality Presets */}
          <div className="space-y-2 pt-1">
            <label className="text-xs font-semibold text-foreground">Audio Quality & Bitrate:</label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: '320k', label: '320 kbps', title: 'Studio Master' },
                { id: '256k', label: '256 kbps', title: 'High Quality' },
                { id: '192k', label: '192 kbps', title: 'Standard' },
                { id: '128k', label: '128 kbps', title: 'Compact' },
              ].map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update({ audioBitrate: item.id })}
                  className={cn(
                    'p-2 rounded-xl border text-center transition-all',
                    bitrate === item.id
                      ? 'border-brand-gold bg-brand-gold/15 text-foreground font-semibold ring-1 ring-brand-gold'
                      : 'border-border text-muted-foreground hover:bg-muted/40'
                  )}
                >
                  <span className="text-xs font-bold block">{item.label}</span>
                  <span className="text-[9px] text-muted-foreground">{item.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------
    // MP4 TO MP3 (Audio Extraction Format)
    // -------------------------------------------------------------
    case 'mp4-to-mp3': {
      const targetFmt = options.targetAudioFormat || 'mp3';
      return (
        <div className="rounded-2xl border border-border/80 bg-background/60 p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <Music className="h-4 w-4 text-brand-gold" />
              <span>Extracted Audio Format</span>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-brand-gold/15 text-brand-gold border border-brand-gold/20 uppercase">
              .{targetFmt}
            </span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Extract Sound Track As:</label>
            <div className="grid grid-cols-5 gap-2">
              {[
                { id: 'mp3', label: 'MP3 (320k)' },
                { id: 'wav', label: 'WAV (Lossless)' },
                { id: 'aac', label: 'AAC (HD)' },
                { id: 'm4a', label: 'M4A (Apple)' },
                { id: 'flac', label: 'FLAC (Studio)' },
              ].map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update({ targetAudioFormat: item.id })}
                  className={cn(
                    'p-2.5 rounded-xl border text-center transition-all text-xs font-semibold',
                    targetFmt === item.id
                      ? 'border-brand-gold bg-brand-gold/15 text-foreground ring-1 ring-brand-gold shadow-xs'
                      : 'border-border text-muted-foreground hover:bg-muted/40'
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    case 'ipynb-to-pdf': {
      return (
        <div className="rounded-2xl border border-border/80 bg-background/60 p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <FileCode className="h-4 w-4 text-brand-sapphire" />
              <span>Jupyter Notebook PDF Settings</span>
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-brand-sapphire/15 text-brand-sapphire border border-brand-sapphire/20">
              Complete High-Def Rendering
            </span>
          </div>
          <div className="p-3.5 rounded-xl border border-border/60 bg-muted/20 space-y-1.5 text-xs text-muted-foreground">
            <div className="font-semibold text-foreground">✨ What will be converted:</div>
            <ul className="list-disc list-inside space-y-0.5 text-[11px]">
              <li>Markdown headings, formatted text, and documentation</li>
              <li>Executable code cells with syntax styling and line numbers</li>
              <li>Output streams (stdout, stderr, text/plain, execution results)</li>
              <li>Multi-page document formatting with headers & page numbers</li>
            </ul>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
}

// =================================================================
// FULLY FUNCTIONAL RESIZE IMAGE COMPONENT
// =================================================================

const RESIZE_PRESETS = [
  {
    group: 'Display & Standard Screens',
    items: [
      { id: '1080p', label: '1080p Full HD (1920 × 1080)', width: 1920, height: 1080, ratio: '16:9' },
      { id: '720p', label: 'HD 720p (1280 × 720)', width: 1280, height: 720, ratio: '16:9' },
      { id: '4k', label: '4K Ultra HD (3840 × 2160)', width: 3840, height: 2160, ratio: '16:9' },
      { id: '2k', label: '2K QHD (2560 × 1440)', width: 2560, height: 1440, ratio: '16:9' },
      { id: '480p', label: 'SD 480p (854 × 480)', width: 854, height: 480, ratio: '16:9' },
    ],
  },
  {
    group: 'Social Media & Feeds',
    items: [
      { id: 'ig-square', label: 'Instagram Square (1080 × 1080)', width: 1080, height: 1080, ratio: '1:1' },
      { id: 'ig-story', label: 'Instagram Story / Reel / TikTok (1080 × 1920)', width: 1080, height: 1920, ratio: '9:16' },
      { id: 'ig-portrait', label: 'Instagram Portrait (1080 × 1350)', width: 1080, height: 1350, ratio: '4:5' },
      { id: 'yt-thumb', label: 'YouTube Thumbnail (1280 × 720)', width: 1280, height: 720, ratio: '16:9' },
      { id: 'yt-banner', label: 'YouTube Channel Banner (2560 × 1440)', width: 2560, height: 1440, ratio: '16:9' },
      { id: 'fb-post', label: 'Facebook Post (1200 × 630)', width: 1200, height: 630, ratio: '1.91:1' },
      { id: 'fb-cover', label: 'Facebook Cover (820 × 312)', width: 820, height: 312, ratio: '2.6:1' },
      { id: 'x-post', label: 'Twitter / X Post (1200 × 675)', width: 1200, height: 675, ratio: '16:9' },
      { id: 'x-header', label: 'Twitter / X Header (1500 × 500)', width: 1500, height: 500, ratio: '3:1' },
      { id: 'li-post', label: 'LinkedIn Post (1200 × 627)', width: 1200, height: 627, ratio: '1.91:1' },
      { id: 'li-banner', label: 'LinkedIn Background Banner (1584 × 396)', width: 1584, height: 396, ratio: '4:1' },
      { id: 'pinterest', label: 'Pinterest Pin (1000 × 1500)', width: 1000, height: 1500, ratio: '2:3' },
    ],
  },
  {
    group: 'Avatars, Web & Icons',
    items: [
      { id: 'avatar', label: 'Profile Avatar / Passport (600 × 600)', width: 600, height: 600, ratio: '1:1' },
      { id: 'email-banner', label: 'Email Newsletter Banner (600 × 200)', width: 600, height: 200, ratio: '3:1' },
      { id: 'thumb', label: 'Web Thumbnail (300 × 300)', width: 300, height: 300, ratio: '1:1' },
      { id: 'favicon', label: 'App Icon / Favicon (128 × 128)', width: 128, height: 128, ratio: '1:1' },
      { id: 'icon-sm', label: 'Small Icon (64 × 64)', width: 64, height: 64, ratio: '1:1' },
    ],
  },
];

interface ResizeImagePanelProps {
  options: ToolOptions;
  onChange: (options: ToolOptions) => void;
  file?: File;
}

function ResizeImagePanel({ options, onChange, file }: ResizeImagePanelProps) {
  const [originalMeta, setOriginalMeta] = React.useState<{ width: number; height: number; size: number } | null>(null);
  const [activeUnit, setActiveUnit] = React.useState<'px' | 'percent' | 'preset'>('px');
  const [aspectLock, setAspectLock] = React.useState<boolean>(options.maintainAspectRatio ?? true);
  const [scalePct, setScalePct] = React.useState<number>(options.scalePercent || 100);

  const targetWidth = options.targetWidth || (originalMeta?.width ?? 1920);
  const targetHeight = options.targetHeight || (originalMeta?.height ?? 1080);
  const fitMode = options.fitMode || (aspectLock ? 'inside' : 'fill');
  const outputFormat = options.outputFormat || 'auto';
  const quality = options.imageQuality || 90;
  const currentPreset = options.resizePreset || 'custom';

  // Read uploaded file metadata
  React.useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      setOriginalMeta({ width: w, height: h, size: file.size });

      // Automatically sync target width and height with original if not user-customized
      if (!options.targetWidth || options.targetWidth === 1920) {
        onChange({
          ...options,
          targetWidth: w,
          targetHeight: h,
          originalWidth: w,
          originalHeight: h,
          maintainAspectRatio: true,
        });
      } else {
        onChange({
          ...options,
          originalWidth: w,
          originalHeight: h,
        });
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, [file]);

  const update = (patch: Partial<ToolOptions>) => {
    onChange({ ...options, ...patch });
  };

  // Width change handler with aspect lock
  const handleWidthChange = (newW: number) => {
    const clampedW = Math.max(1, Math.min(8000, newW));
    if (aspectLock) {
      const ratio = originalMeta
        ? originalMeta.width / originalMeta.height
        : targetWidth && targetHeight
        ? targetWidth / targetHeight
        : 1;
      const newH = Math.max(1, Math.round(clampedW / ratio));
      update({
        targetWidth: clampedW,
        targetHeight: newH,
        resizePreset: 'custom',
        maintainAspectRatio: true,
      });
    } else {
      update({
        targetWidth: clampedW,
        resizePreset: 'custom',
      });
    }
  };

  // Height change handler with aspect lock
  const handleHeightChange = (newH: number) => {
    const clampedH = Math.max(1, Math.min(8000, newH));
    if (aspectLock) {
      const ratio = originalMeta
        ? originalMeta.width / originalMeta.height
        : targetWidth && targetHeight
        ? targetWidth / targetHeight
        : 1;
      const newW = Math.max(1, Math.round(clampedH * ratio));
      update({
        targetWidth: newW,
        targetHeight: clampedH,
        resizePreset: 'custom',
        maintainAspectRatio: true,
      });
    } else {
      update({
        targetHeight: clampedH,
        resizePreset: 'custom',
      });
    }
  };

  // Swap Width & Height
  const handleSwap = () => {
    update({
      targetWidth: targetHeight,
      targetHeight: targetWidth,
      resizePreset: 'custom',
    });
  };

  // Percentage scaling
  const handlePercentageScale = (pct: number) => {
    setScalePct(pct);
    const baseW = originalMeta?.width || targetWidth || 1920;
    const baseH = originalMeta?.height || targetHeight || 1080;
    const newW = Math.max(1, Math.round(baseW * (pct / 100)));
    const newH = Math.max(1, Math.round(baseH * (pct / 100)));
    update({
      targetWidth: newW,
      targetHeight: newH,
      scalePercent: pct,
      resizePreset: 'custom',
      maintainAspectRatio: true,
    });
  };

  // Preset Selection
  const handlePresetSelect = (presetId: string) => {
    if (presetId === 'custom') {
      update({ resizePreset: 'custom' });
      return;
    }
    for (const g of RESIZE_PRESETS) {
      const found = g.items.find(item => item.id === presetId);
      if (found) {
        update({
          resizePreset: found.id,
          targetWidth: found.width,
          targetHeight: found.height,
        });
        return;
      }
    }
  };

  // Lock Toggle
  const toggleLock = () => {
    const next = !aspectLock;
    setAspectLock(next);
    update({ maintainAspectRatio: next });
  };

  // Calculation for scale percentage indicator
  const origW = originalMeta?.width || targetWidth;
  const currentScalePercent = origW ? Math.round((targetWidth / origW) * 100) : 100;

  return (
    <div className="rounded-2xl border border-border/80 bg-background/60 p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-bold text-foreground">
          <Maximize2 className="h-4 w-4 text-brand-gold" />
          <span>Resize Image & Dimension Customizer</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-brand-gold/15 text-brand-gold border border-brand-gold/20">
            {targetWidth} × {targetHeight} px
          </span>
        </div>
      </div>

      {/* Original Image Metadata Banner */}
      {originalMeta && (
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/30 border border-border/60 text-xs">
          <div className="flex items-center gap-2 text-muted-foreground">
            <ImageIcon className="h-3.5 w-3.5 text-brand-gold" />
            <span>
              Original: <strong className="text-foreground">{originalMeta.width} × {originalMeta.height} px</strong>
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-background border border-border/60">
              {(originalMeta.width / originalMeta.height).toFixed(2)}:1
            </span>
          </div>
          <div className="text-[11px] font-medium text-brand-gold">
            Scale: {currentScalePercent}%
          </div>
        </div>
      )}

      {/* Mode / Unit Selector */}
      <div className="flex items-center p-1 rounded-xl bg-muted/30 border border-border/60">
        {[
          { id: 'px', label: 'Dimensions (Pixels)', icon: Maximize2 },
          { id: 'percent', label: 'Percentage Scale (%)', icon: Percent },
          { id: 'preset', label: 'Standard Presets', icon: Sliders },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeUnit === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveUnit(tab.id as any)}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg transition-all',
                isActive
                  ? 'bg-background text-foreground shadow-xs border border-border/60'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: EXACT DIMENSIONS (PIXELS) */}
      {activeUnit === 'px' && (
        <div className="space-y-3">
          <div className="grid grid-cols-[1fr,auto,1fr] gap-2 items-center">
            {/* Width */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground flex items-center justify-between">
                <span>Width (px)</span>
                <span className="text-[10px] text-muted-foreground">W</span>
              </label>
              <input
                type="number"
                min={1}
                max={8000}
                value={targetWidth}
                onChange={e => handleWidthChange(parseInt(e.target.value) || 1)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand-gold font-mono font-bold"
              />
            </div>

            {/* Lock & Swap Controls */}
            <div className="flex flex-col items-center gap-1 pt-5">
              <button
                type="button"
                onClick={toggleLock}
                title={aspectLock ? 'Aspect Ratio Locked (Click to Unlock)' : 'Aspect Ratio Free (Click to Lock)'}
                className={cn(
                  'p-2 rounded-xl border transition-all',
                  aspectLock
                    ? 'border-brand-gold bg-brand-gold/15 text-brand-gold shadow-xs ring-1 ring-brand-gold'
                    : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted/40'
                )}
              >
                {aspectLock ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={handleSwap}
                title="Swap Width and Height"
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Height */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground flex items-center justify-between">
                <span>Height (px)</span>
                <span className="text-[10px] text-muted-foreground">H</span>
              </label>
              <input
                type="number"
                min={1}
                max={8000}
                value={targetHeight}
                onChange={e => handleHeightChange(parseInt(e.target.value) || 1)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand-gold font-mono font-bold"
              />
            </div>
          </div>

          {/* Quick Step Adjustments */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-muted-foreground font-medium">Quick Adjustments:</span>
            <div className="flex gap-1.5">
              {[
                { label: '-100px', change: -100 },
                { label: '-50px', change: -50 },
                { label: '+50px', change: 50 },
                { label: '+100px', change: 100 },
              ].map(adj => (
                <button
                  key={adj.label}
                  type="button"
                  onClick={() => handleWidthChange(targetWidth + adj.change)}
                  className="px-2 py-0.5 rounded-lg border border-border/80 text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-all"
                >
                  {adj.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PERCENTAGE SCALE */}
      {activeUnit === 'percent' && (
        <div className="space-y-3.5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-foreground">
              <span>Resize Scale Factor:</span>
              <span className="font-mono text-brand-gold text-sm font-bold">{scalePct}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={400}
              step={5}
              value={scalePct}
              onChange={e => handlePercentageScale(parseInt(e.target.value) || 100)}
              className="w-full accent-brand-gold cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>10% (Small)</span>
              <span>100% (Original)</span>
              <span>200% (2x)</span>
              <span>400% (4x)</span>
            </div>
          </div>

          {/* Quick Percentage Buttons */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-foreground">Quick Scales:</span>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              {[25, 50, 75, 100, 150, 200, 300].map(pct => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handlePercentageScale(pct)}
                  className={cn(
                    'py-1.5 px-2 rounded-xl border text-xs font-bold transition-all text-center',
                    scalePct === pct
                      ? 'border-brand-gold bg-brand-gold/15 text-foreground ring-1 ring-brand-gold shadow-xs'
                      : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted/40'
                  )}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PRESETS */}
      {activeUnit === 'preset' && (
        <div className="space-y-3">
          {/* Quick 1-Click Popular Preset Cards */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Popular Resolution Presets:</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: '1080p', title: '1080p Full HD', dims: '1920 × 1080' },
                { id: 'ig-square', title: 'Instagram Post', dims: '1080 × 1080' },
                { id: 'ig-story', title: 'Story / Reel', dims: '1080 × 1920' },
                { id: 'yt-thumb', title: 'YouTube Thumb', dims: '1280 × 720' },
              ].map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePresetSelect(item.id)}
                  className={cn(
                    'p-2.5 rounded-xl border text-left transition-all',
                    currentPreset === item.id
                      ? 'border-brand-gold bg-brand-gold/15 text-foreground ring-1 ring-brand-gold shadow-xs'
                      : 'border-border text-muted-foreground hover:bg-muted/40'
                  )}
                >
                  <span className="text-xs font-bold text-foreground block">{item.title}</span>
                  <span className="text-[10px] text-muted-foreground font-mono">{item.dims}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Full Preset Catalog Dropdown */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">All Formats & Platforms:</label>
            <select
              value={currentPreset}
              onChange={e => handlePresetSelect(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground font-medium focus:outline-none focus:ring-2 focus:ring-brand-gold cursor-pointer"
            >
              <option value="custom">-- Select Preset Category --</option>
              {RESIZE_PRESETS.map(group => (
                <optgroup key={group.group} label={group.group}>
                  {group.items.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* FIT & RESIZING MODE */}
      <div className="space-y-2 pt-1 border-t border-border/50">
        <label className="text-xs font-semibold text-foreground">Scaling & Cropping Behavior:</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'inside', title: 'Fit Within', desc: 'Preserves full photo without crop' },
            { id: 'cover', title: 'Fill & Crop', desc: 'Fills target frame, crops edges' },
            { id: 'fill', title: 'Exact Stretch', desc: 'Forces exact pixel width & height' },
            { id: 'contain', title: 'Pad Canvas', desc: 'Letterbox borders with canvas' },
          ].map(mode => (
            <button
              key={mode.id}
              type="button"
              onClick={() => update({ fitMode: mode.id as any })}
              className={cn(
                'p-2 rounded-xl border text-left transition-all',
                fitMode === mode.id
                  ? 'border-brand-gold bg-brand-gold/15 text-foreground ring-1 ring-brand-gold shadow-xs'
                  : 'border-border text-muted-foreground hover:bg-muted/40'
              )}
            >
              <span className="text-xs font-bold text-foreground block">{mode.title}</span>
              <span className="text-[10px] text-muted-foreground leading-tight block">{mode.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* OUTPUT FORMAT & QUALITY */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-border/50">
        {/* Output Format */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Target Image Format:</label>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { id: 'auto', label: 'Original' },
              { id: 'jpg', label: 'JPG' },
              { id: 'png', label: 'PNG' },
              { id: 'webp', label: 'WEBP' },
            ].map(fmt => (
              <button
                key={fmt.id}
                type="button"
                onClick={() => update({ outputFormat: fmt.id })}
                className={cn(
                  'py-1.5 rounded-lg border text-xs font-bold text-center transition-all',
                  outputFormat === fmt.id
                    ? 'border-brand-gold bg-brand-gold/15 text-foreground ring-1 ring-brand-gold shadow-xs'
                    : 'border-border text-muted-foreground hover:bg-muted/40'
                )}
              >
                {fmt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quality */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-foreground">
            <span>Compression Quality:</span>
            <span className="font-mono text-brand-gold font-bold">{quality}%</span>
          </div>
          <input
            type="range"
            min={50}
            max={100}
            step={5}
            value={quality}
            onChange={e => update({ imageQuality: parseInt(e.target.value) || 90 })}
            className="w-full accent-brand-gold cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>Compact (50%)</span>
            <span>Balanced (80%)</span>
            <span>Max Quality (100%)</span>
          </div>
        </div>
      </div>

      {/* Aspect Ratio Lock Toggle Checkbox */}
      <div className="flex items-center justify-between pt-1 border-t border-border/50 text-xs">
        <label className="flex items-center gap-2 text-muted-foreground cursor-pointer select-none">
          <input
            type="checkbox"
            checked={aspectLock}
            onChange={toggleLock}
            className="rounded border-border accent-brand-gold cursor-pointer"
          />
          <span>Maintain aspect ratio constraint automatically</span>
        </label>
        <span className="text-[11px] text-muted-foreground font-mono">
          Target Ratio: {(targetWidth / targetHeight).toFixed(2)}:1
        </span>
      </div>
    </div>
  );
}

// =================================================================
// FULLY FUNCTIONAL INTERACTIVE DRAGGABLE CROP COMPONENT
// =================================================================

const CROP_RATIOS = [
  { id: '1:1', label: '1:1 Square', desc: 'Instagram, Avatar', w: 1, h: 1 },
  { id: '16:9', label: '16:9 Wide', desc: 'YouTube, Desktop', w: 16, h: 9 },
  { id: '9:16', label: '9:16 Vertical', desc: 'Reels, Story, TikTok', w: 9, h: 16 },
  { id: '4:3', label: '4:3 Standard', desc: 'Classic Photo', w: 4, h: 3 },
  { id: '3:4', label: '3:4 Portrait', desc: 'Photo Print', w: 3, h: 4 },
  { id: '3:2', label: '3:2 DSLR', desc: '35mm Camera', w: 3, h: 2 },
  { id: '2:3', label: '2:3 Poster', desc: 'Portrait Banner', w: 2, h: 3 },
  { id: '5:4', label: '5:4 Medium', desc: 'Gallery Print', w: 5, h: 4 },
  { id: 'free', label: 'Free Dynamic', desc: 'Custom Box Crop', w: 0, h: 0 },
];

const getPresetRatio = (presetId: string): number | null => {
  const item = CROP_RATIOS.find(r => r.id === presetId);
  if (!item || item.w === 0 || item.h === 0) return null;
  return item.w / item.h;
};

interface CropImagePanelProps {
  options: ToolOptions;
  onChange: (options: ToolOptions) => void;
  file?: File;
}

function CropImagePanel({ options, onChange, file }: CropImagePanelProps) {
  const [imageSrc, setImageSrc] = React.useState<string | null>(null);
  const [imageMeta, setImageMeta] = React.useState<{ width: number; height: number; size: number } | null>(null);
  const [cropMode, setCropMode] = React.useState<'template' | 'dynamic'>(options.aspectRatioPreset === 'free' ? 'dynamic' : 'template');
  const [activePreset, setActivePreset] = React.useState<string>(options.aspectRatioPreset || '1:1');
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const imageWrapperRef = React.useRef<HTMLDivElement | null>(null);
  const [containerSize, setContainerSize] = React.useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const isDraggingRef = React.useRef(false);

  // Position and size state in percentage of actual image (0 to 100)
  const [box, setBox] = React.useState({
    x: options.cropXPercent ?? 10,
    y: options.cropYPercent ?? 10,
    w: options.cropWidthPercent ?? 80,
    h: options.cropHeightPercent ?? 80,
  });

  // Track container resize to keep display wrapper tightly fit to image aspect ratio
  React.useEffect(() => {
    if (!containerRef.current) return;
    const updateSize = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(containerRef.current);
    window.addEventListener('resize', updateSize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  // Drag interaction tracker
  const dragTracker = React.useRef<{
    mode: 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'w' | 'e';
    startX: number;
    startY: number;
    initX: number;
    initY: number;
    initW: number;
    initH: number;
  } | null>(null);

  // Calculate box dimensions for a given preset ratio
  const calculateBoxForPreset = React.useCallback(
    (
      presetId: string,
      currentBox: { x: number; y: number; w: number; h: number },
      meta?: { width: number; height: number } | null
    ) => {
      const targetRatio = getPresetRatio(presetId);
      if (!targetRatio) return currentBox;

      const m = meta ?? imageMeta;
      const currentImgRatio = m ? m.width / m.height : 1;
      // targetRatio = (box.w * imgW) / (box.h * imgH) = (box.w / box.h) * currentImgRatio
      // Therefore: pctRatio = (box.w / box.h) = targetRatio / currentImgRatio
      const pctRatio = targetRatio / currentImgRatio;

      // Preserve center of current box as much as possible
      const centerX = currentBox.x + currentBox.w / 2;
      const centerY = currentBox.y + currentBox.h / 2;

      // Fit a prominent crop box within image boundaries
      // Target area based on current box area or standard ~75% fit
      const currentArea = currentBox.w * currentBox.h;
      const baseArea = currentArea > 100 && currentArea <= 9800 ? currentArea : 5625; // 75x75

      let newH = Math.sqrt(baseArea / pctRatio);
      let newW = newH * pctRatio;

      // Limit to max 90% dimension for clean margins
      const maxBound = 88;
      if (newW > maxBound) {
        newW = maxBound;
        newH = newW / pctRatio;
      }
      if (newH > maxBound) {
        newH = maxBound;
        newW = newH * pctRatio;
      }

      // Minimum reasonable bounds
      const minBound = 15;
      if (newW < minBound) {
        newW = minBound;
        newH = newW / pctRatio;
      }
      if (newH < minBound) {
        newH = minBound;
        newW = newH * pctRatio;
      }

      // Hard boundary check
      if (newW > 100) {
        newW = 100;
        newH = 100 / pctRatio;
      }
      if (newH > 100) {
        newH = 100;
        newW = 100 * pctRatio;
      }

      // Center around current (centerX, centerY)
      let newX = centerX - newW / 2;
      let newY = centerY - newH / 2;

      // Clamp strictly inside [0, 100] while maintaining exact width and height
      if (newX < 0) {
        newX = 0;
      } else if (newX + newW > 100) {
        newX = 100 - newW;
      }

      if (newY < 0) {
        newY = 0;
      } else if (newY + newH > 100) {
        newY = 100 - newH;
      }

      newX = Math.max(0, Math.min(100 - newW, newX));
      newY = Math.max(0, Math.min(100 - newH, newY));

      return {
        x: Number(newX.toFixed(2)),
        y: Number(newY.toFixed(2)),
        w: Number(newW.toFixed(2)),
        h: Number(newH.toFixed(2)),
      };
    },
    [imageMeta]
  );

  // Read uploaded file image
  React.useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    const img = new Image();
    img.onload = () => {
      const meta = { width: img.naturalWidth, height: img.naturalHeight, size: file.size };
      setImageMeta(meta);
      URL.revokeObjectURL(url);

      // Auto-initialize crop box to active preset if not already explicitly customized
      const targetPreset = options.aspectRatioPreset || activePreset || '1:1';
      if (
        options.cropXPercent === undefined ||
        options.cropYPercent === undefined ||
        options.cropWidthPercent === undefined ||
        options.cropHeightPercent === undefined
      ) {
        const item = CROP_RATIOS.find(r => r.id === targetPreset);
        if (item && item.w > 0 && item.h > 0) {
          const initialBox = calculateBoxForPreset(targetPreset, { x: 10, y: 10, w: 80, h: 80 }, meta);
          setBox(initialBox);
          onChange({
            ...options,
            cropXPercent: initialBox.x,
            cropYPercent: initialBox.y,
            cropWidthPercent: initialBox.w,
            cropHeightPercent: initialBox.h,
            aspectRatioPreset: targetPreset as any,
          });
        }
      }
    };
    img.src = url;
  }, [file]);

  // Keep state in sync with external options
  React.useEffect(() => {
    if (
      options.cropXPercent !== undefined &&
      options.cropYPercent !== undefined &&
      options.cropWidthPercent !== undefined &&
      options.cropHeightPercent !== undefined
    ) {
      setBox({
        x: options.cropXPercent,
        y: options.cropYPercent,
        w: options.cropWidthPercent,
        h: options.cropHeightPercent,
      });
    }
  }, [options.cropXPercent, options.cropYPercent, options.cropWidthPercent, options.cropHeightPercent]);

  const updateCropBox = (newBox: { x: number; y: number; w: number; h: number }, newPreset?: string) => {
    const clamped = {
      x: Math.max(0, Math.min(99, Number(newBox.x.toFixed(2)))),
      y: Math.max(0, Math.min(99, Number(newBox.y.toFixed(2)))),
      w: Math.max(1, Math.min(100 - Number(newBox.x.toFixed(2)), Number(newBox.w.toFixed(2)))),
      h: Math.max(1, Math.min(100 - Number(newBox.y.toFixed(2)), Number(newBox.h.toFixed(2)))),
    };
    setBox(clamped);
    onChange({
      ...options,
      cropXPercent: clamped.x,
      cropYPercent: clamped.y,
      cropWidthPercent: clamped.w,
      cropHeightPercent: clamped.h,
      ...(newPreset ? { aspectRatioPreset: newPreset as any } : {}),
    });
  };

  // Preset switch handler - immediately calculates new frame with exact aspect ratio
  const handlePresetSelect = (presetId: string) => {
    setActivePreset(presetId);
    if (presetId === 'free') {
      setCropMode('dynamic');
      updateCropBox(box, 'free');
      return;
    }
    setCropMode('template');
    const newBox = calculateBoxForPreset(presetId, box);
    updateCropBox(newBox, presetId);
  };

  // Pointer event handlers for moving & resizing the crop frame
  const handlePointerDown = (
    e: React.PointerEvent,
    mode: 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'w' | 'e'
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const targetRef = imageWrapperRef.current || containerRef.current;
    if (!targetRef) return;

    dragTracker.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      initX: box.x,
      initY: box.y,
      initW: box.w,
      initH: box.h,
    };
    isDraggingRef.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !dragTracker.current) return;
    const rect = imageWrapperRef.current?.getBoundingClientRect() || containerRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;

    const dx = ((e.clientX - dragTracker.current.startX) / rect.width) * 100;
    const dy = ((e.clientY - dragTracker.current.startY) / rect.height) * 100;
    const { mode, initX, initY, initW, initH } = dragTracker.current;

    if (mode === 'move') {
      const newX = Math.max(0, Math.min(100 - initW, initX + dx));
      const newY = Math.max(0, Math.min(100 - initH, initY + dy));
      setBox({ x: Number(newX.toFixed(2)), y: Number(newY.toFixed(2)), w: initW, h: initH });
      return;
    }

    const targetRatio = activePreset !== 'free' ? getPresetRatio(activePreset) : null;
    const currentImgRatio = imageMeta ? imageMeta.width / imageMeta.height : 1;
    const pctRatio = targetRatio ? targetRatio / currentImgRatio : null;

    let newX = initX;
    let newY = initY;
    let newW = initW;
    let newH = initH;

    if (!pctRatio) {
      // Dynamic freeform resizing
      if (mode === 'se') {
        newW = Math.max(5, Math.min(100 - initX, initW + dx));
        newH = Math.max(5, Math.min(100 - initY, initH + dy));
      } else if (mode === 'sw') {
        const rightEdge = initX + initW;
        newX = Math.max(0, Math.min(rightEdge - 5, initX + dx));
        newW = rightEdge - newX;
        newH = Math.max(5, Math.min(100 - initY, initH + dy));
      } else if (mode === 'ne') {
        const bottomEdge = initY + initH;
        newY = Math.max(0, Math.min(bottomEdge - 5, initY + dy));
        newH = bottomEdge - newY;
        newW = Math.max(5, Math.min(100 - initX, initW + dx));
      } else if (mode === 'nw') {
        const rightEdge = initX + initW;
        const bottomEdge = initY + initH;
        newX = Math.max(0, Math.min(rightEdge - 5, initX + dx));
        newY = Math.max(0, Math.min(bottomEdge - 5, initY + dy));
        newW = rightEdge - newX;
        newH = bottomEdge - newY;
      } else if (mode === 'e') {
        newW = Math.max(5, Math.min(100 - initX, initW + dx));
      } else if (mode === 's') {
        newH = Math.max(5, Math.min(100 - initY, initH + dy));
      } else if (mode === 'w') {
        const rightEdge = initX + initW;
        newX = Math.max(0, Math.min(rightEdge - 5, initX + dx));
        newW = rightEdge - newX;
      } else if (mode === 'n') {
        const bottomEdge = initY + initH;
        newY = Math.max(0, Math.min(bottomEdge - 5, initY + dy));
        newH = bottomEdge - newY;
      }
    } else {
      // PRESET RATIO LOCKED RESIZING
      if (mode === 'se') {
        const delta = Math.abs(dx) > Math.abs(dy * pctRatio) ? dx : dy * pctRatio;
        const maxW = Math.min(100 - initX, (100 - initY) * pctRatio);
        const minW = Math.max(5, 5 * pctRatio);
        newW = Math.max(minW, Math.min(maxW, initW + delta));
        newH = newW / pctRatio;
        newX = initX;
        newY = initY;
      } else if (mode === 'sw') {
        const initRight = initX + initW;
        const delta = Math.abs(dx) > Math.abs(dy * pctRatio) ? -dx : dy * pctRatio;
        const maxW = Math.min(initRight, (100 - initY) * pctRatio);
        const minW = Math.max(5, 5 * pctRatio);
        newW = Math.max(minW, Math.min(maxW, initW + delta));
        newH = newW / pctRatio;
        newX = initRight - newW;
        newY = initY;
      } else if (mode === 'ne') {
        const initBottom = initY + initH;
        const delta = Math.abs(dx) > Math.abs(dy * pctRatio) ? dx : -dy * pctRatio;
        const maxW = Math.min(100 - initX, initBottom * pctRatio);
        const minW = Math.max(5, 5 * pctRatio);
        newW = Math.max(minW, Math.min(maxW, initW + delta));
        newH = newW / pctRatio;
        newX = initX;
        newY = initBottom - newH;
      } else if (mode === 'nw') {
        const initRight = initX + initW;
        const initBottom = initY + initH;
        const delta = Math.abs(dx) > Math.abs(dy * pctRatio) ? -dx : -dy * pctRatio;
        const maxW = Math.min(initRight, initBottom * pctRatio);
        const minW = Math.max(5, 5 * pctRatio);
        newW = Math.max(minW, Math.min(maxW, initW + delta));
        newH = newW / pctRatio;
        newX = initRight - newW;
        newY = initBottom - newH;
      } else if (mode === 'e' || mode === 'w') {
        const delta = mode === 'e' ? dx : -dx;
        const centerY = initY + initH / 2;
        const candW = initW + delta;
        const maxH = Math.min(centerY * 2, (100 - centerY) * 2, 100);
        const maxW = Math.min(mode === 'e' ? 100 - initX : initX + initW, maxH * pctRatio, 100);
        const minW = Math.max(5, 5 * pctRatio);
        newW = Math.max(minW, Math.min(maxW, candW));
        newH = newW / pctRatio;
        newX = mode === 'e' ? initX : initX + initW - newW;
        newY = Math.max(0, Math.min(100 - newH, centerY - newH / 2));
      } else if (mode === 's' || mode === 'n') {
        const delta = mode === 's' ? dy : -dy;
        const centerX = initX + initW / 2;
        const candH = initH + delta;
        const maxW = Math.min(centerX * 2, (100 - centerX) * 2, 100);
        const maxH = Math.min(mode === 's' ? 100 - initY : initY + initH, maxW / pctRatio, 100);
        const minH = Math.max(5, 5 / pctRatio);
        newH = Math.max(minH, Math.min(maxH, candH));
        newW = newH * pctRatio;
        newY = mode === 's' ? initY : initY + initH - newH;
        newX = Math.max(0, Math.min(100 - newW, centerX - newW / 2));
      }
    }

    setBox({
      x: Number(newX.toFixed(2)),
      y: Number(newY.toFixed(2)),
      w: Number(newW.toFixed(2)),
      h: Number(newH.toFixed(2)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    dragTracker.current = null;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
    updateCropBox(box);
  };

  // Quick alignment triggers preserving preset ratio
  const alignFrame = (pos: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'fit') => {
    let newX = box.x;
    let newY = box.y;
    let newW = box.w;
    let newH = box.h;

    if (pos === 'center') {
      newX = (100 - newW) / 2;
      newY = (100 - newH) / 2;
    } else if (pos === 'top-left') {
      newX = 0;
      newY = 0;
    } else if (pos === 'top-right') {
      newX = 100 - newW;
      newY = 0;
    } else if (pos === 'bottom-left') {
      newX = 0;
      newY = 100 - newH;
    } else if (pos === 'bottom-right') {
      newX = 100 - newW;
      newY = 100 - newH;
    } else if (pos === 'fit') {
      if (activePreset !== 'free') {
        const targetRatio = getPresetRatio(activePreset);
        const currentImgRatio = imageMeta ? imageMeta.width / imageMeta.height : 1;
        const pctRatio = targetRatio ? targetRatio / currentImgRatio : 1;
        if (pctRatio >= 1) {
          newW = 100;
          newH = 100 / pctRatio;
          if (newH > 100) {
            newH = 100;
            newW = 100 * pctRatio;
          }
        } else {
          newH = 100;
          newW = 100 * pctRatio;
          if (newW > 100) {
            newW = 100;
            newH = 100 / pctRatio;
          }
        }
        newX = (100 - newW) / 2;
        newY = (100 - newH) / 2;
      } else {
        newX = 0;
        newY = 0;
        newW = 100;
        newH = 100;
      }
    }

    updateCropBox({ x: newX, y: newY, w: newW, h: newH });
  };

  // Slider change handlers with aspect ratio locking
  const handleSliderW = (val: number) => {
    if (activePreset === 'free') {
      const clampedW = Math.max(5, Math.min(100 - box.x, val));
      updateCropBox({ ...box, w: clampedW });
    } else {
      const targetRatio = getPresetRatio(activePreset);
      const currentImgRatio = imageMeta ? imageMeta.width / imageMeta.height : 1;
      const pctRatio = targetRatio ? targetRatio / currentImgRatio : 1;
      let newW = Math.max(5, Math.min(100, val));
      let newH = newW / pctRatio;
      if (newH > 100) {
        newH = 100;
        newW = newH * pctRatio;
      }
      let newX = box.x;
      let newY = box.y;
      if (newX + newW > 100) newX = 100 - newW;
      if (newY + newH > 100) newY = 100 - newH;
      updateCropBox({ x: newX, y: newY, w: newW, h: newH });
    }
  };

  const handleSliderH = (val: number) => {
    if (activePreset === 'free') {
      const clampedH = Math.max(5, Math.min(100 - box.y, val));
      updateCropBox({ ...box, h: clampedH });
    } else {
      const targetRatio = getPresetRatio(activePreset);
      const currentImgRatio = imageMeta ? imageMeta.width / imageMeta.height : 1;
      const pctRatio = targetRatio ? targetRatio / currentImgRatio : 1;
      let newH = Math.max(5, Math.min(100, val));
      let newW = newH * pctRatio;
      if (newW > 100) {
        newW = 100;
        newH = newW / pctRatio;
      }
      let newX = box.x;
      let newY = box.y;
      if (newX + newW > 100) newX = 100 - newW;
      if (newY + newH > 100) newY = 100 - newH;
      updateCropBox({ x: newX, y: newY, w: newW, h: newH });
    }
  };

  // Accurate preview dimensions
  let estW = imageMeta ? Math.round((imageMeta.width * box.w) / 100) : 800;
  let estH = imageMeta ? Math.round((imageMeta.height * box.h) / 100) : 600;
  if (imageMeta && activePreset !== 'free') {
    const item = CROP_RATIOS.find(r => r.id === activePreset);
    if (item && item.w > 0 && item.h > 0) {
      if (item.w === item.h) {
        const side = Math.min(estW, estH);
        estW = side;
        estH = side;
      } else {
        estH = Math.max(1, Math.round((estW * item.h) / item.w));
      }
    }
  }

  // Calculate pixel dimensions for image display wrapper tightly fitted inside container
  const imgRatio = imageMeta ? imageMeta.width / imageMeta.height : 16 / 9;
  let dispWidth = containerSize.width || 600;
  let dispHeight = containerSize.height || 340;
  if (containerSize.width > 0 && containerSize.height > 0) {
    const cRatio = containerSize.width / containerSize.height;
    if (cRatio > imgRatio) {
      dispHeight = containerSize.height;
      dispWidth = Math.round(dispHeight * imgRatio);
    } else {
      dispWidth = containerSize.width;
      dispHeight = Math.round(dispWidth / imgRatio);
    }
  }

  return (
    <div className="rounded-2xl border border-border/80 bg-background/60 p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-bold text-foreground">
          <Crop className="h-4 w-4 text-brand-gold" />
          <span>Interactive Image Cropper & Frame Setter</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-brand-gold/15 text-brand-gold border border-brand-gold/20">
            {activePreset === 'free' ? 'Dynamic Free Crop' : activePreset}
          </span>
        </div>
      </div>

      {/* Mode Switcher: Pre-Template Presets vs Dynamic Freeform */}
      <div className="flex items-center p-1 rounded-xl bg-muted/30 border border-border/60">
        <button
          type="button"
          onClick={() => {
            setCropMode('template');
            if (activePreset === 'free') handlePresetSelect('1:1');
          }}
          className={cn(
            'flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg transition-all',
            cropMode === 'template'
              ? 'bg-background text-foreground shadow-xs border border-border/60'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>Pre-Template Presets</span>
        </button>
        <button
          type="button"
          onClick={() => handlePresetSelect('free')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg transition-all',
            cropMode === 'dynamic'
              ? 'bg-background text-foreground shadow-xs border border-border/60'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>Dynamic Custom Crop</span>
        </button>
      </div>

      {/* Aspect Ratio Template Presets Grid */}
      {cropMode === 'template' && (
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Aspect Ratio Templates:</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CROP_RATIOS.filter(r => r.id !== 'free').map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePresetSelect(item.id)}
                className={cn(
                  'p-2 rounded-xl border text-left transition-all',
                  activePreset === item.id
                    ? 'border-brand-gold bg-brand-gold/15 text-foreground ring-1 ring-brand-gold shadow-xs'
                    : 'border-border text-muted-foreground hover:bg-muted/40'
                )}
              >
                <span className="text-xs font-bold text-foreground block">{item.label}</span>
                <span className="text-[10px] text-muted-foreground">{item.desc}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* INTERACTIVE CROP AREA PREVIEW */}
      <div className="space-y-2 pt-1 border-t border-border/50">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-foreground">
            <span>Crop Area Preview:</span>
            <span className="text-[11px] font-normal text-muted-foreground">(Drag frame or handles to position)</span>
          </div>
          <span className="font-mono text-[11px] text-brand-gold font-bold">
            {estW} × {estH} px • Pos: ({Math.round(box.x)}%, {Math.round(box.y)}%)
          </span>
        </div>

        {/* Visual Interactive Viewport Container */}
        <div
          ref={containerRef}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="relative w-full h-[320px] sm:h-[360px] rounded-2xl bg-zinc-950 border border-border/80 flex items-center justify-center overflow-hidden select-none touch-none shadow-inner"
        >
          {imageSrc ? (
            <div
              ref={imageWrapperRef}
              style={{
                width: `${dispWidth}px`,
                height: `${dispHeight}px`,
                position: 'relative',
              }}
              className="relative select-none touch-none"
            >
              {/* Image Canvas */}
              <img
                src={imageSrc}
                alt="Crop Source"
                className="w-full h-full object-fill pointer-events-none opacity-85 select-none block"
                draggable={false}
              />

              {/* Semi-transparent Dimming Backdrop Mask */}
              <div className="absolute inset-0 bg-black/50 pointer-events-none" />

              {/* ACTIVE DRAGGABLE & RESIZABLE CROP FRAME BOX */}
              <div
                style={{
                  left: `${box.x}%`,
                  top: `${box.y}%`,
                  width: `${box.w}%`,
                  height: `${box.h}%`,
                }}
                onPointerDown={e => handlePointerDown(e, 'move')}
                className="absolute border-2 border-brand-gold bg-transparent shadow-[0_0_0_9999px_rgba(0,0,0,0.50)] cursor-move group transition-shadow hover:shadow-[0_0_0_9999px_rgba(0,0,0,0.60),0_0_15px_rgba(234,179,8,0.35)]"
              >
                {/* Rule of Thirds Grid Overlay */}
                <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-60">
                  <div className="border-r border-b border-brand-gold/60" />
                  <div className="border-r border-b border-brand-gold/60" />
                  <div className="border-b border-brand-gold/60" />
                  <div className="border-r border-b border-brand-gold/60" />
                  <div className="border-r border-b border-brand-gold/60" />
                  <div className="border-b border-brand-gold/60" />
                  <div className="border-r border-brand-gold/60" />
                  <div className="border-r border-brand-gold/60" />
                  <div />
                </div>

                {/* Center Drag Grip Badge */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-black bg-brand-gold/90 px-2 py-0.5 rounded-full shadow-md backdrop-blur-xs opacity-85 group-hover:opacity-100 transition-opacity">
                    <Move className="h-3 w-3" />
                    <span>Drag Frame</span>
                  </span>
                </div>

                {/* 4 Corner Resize Handles */}
                <div
                  onPointerDown={e => handlePointerDown(e, 'nw')}
                  className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 bg-brand-gold border-2 border-black rounded-xs cursor-nwse-resize shadow-md"
                />
                <div
                  onPointerDown={e => handlePointerDown(e, 'ne')}
                  className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-brand-gold border-2 border-black rounded-xs cursor-nesw-resize shadow-md"
                />
                <div
                  onPointerDown={e => handlePointerDown(e, 'sw')}
                  className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 bg-brand-gold border-2 border-black rounded-xs cursor-nesw-resize shadow-md"
                />
                <div
                  onPointerDown={e => handlePointerDown(e, 'se')}
                  className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 bg-brand-gold border-2 border-black rounded-xs cursor-nwse-resize shadow-md"
                />

                {/* 4 Edge Resize Handles */}
                <div
                  onPointerDown={e => handlePointerDown(e, 'n')}
                  className="absolute -top-1 left-1/2 -translate-x-1/2 w-6 h-2 bg-brand-gold border border-black rounded-xs cursor-ns-resize shadow-xs"
                />
                <div
                  onPointerDown={e => handlePointerDown(e, 's')}
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-2 bg-brand-gold border border-black rounded-xs cursor-ns-resize shadow-xs"
                />
                <div
                  onPointerDown={e => handlePointerDown(e, 'w')}
                  className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-6 bg-brand-gold border border-black rounded-xs cursor-ew-resize shadow-xs"
                />
                <div
                  onPointerDown={e => handlePointerDown(e, 'e')}
                  className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-6 bg-brand-gold border border-black rounded-xs cursor-ew-resize shadow-xs"
                />
              </div>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground gap-2">
              <ImageIcon className="h-8 w-8 opacity-40 text-brand-gold" />
              <span className="text-xs">Upload an image to interactively position crop frame</span>
            </div>
          )}
        </div>

        {/* Quick Position Alignment Presets */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
          <span className="text-[11px] text-muted-foreground font-medium">Quick Align Position:</span>
          <div className="flex flex-wrap gap-1">
            {[
              { id: 'center', label: 'Center' },
              { id: 'top-left', label: 'Top-Left' },
              { id: 'top-right', label: 'Top-Right' },
              { id: 'bottom-left', label: 'Bottom-Left' },
              { id: 'bottom-right', label: 'Bottom-Right' },
              { id: 'fit', label: 'Fit Frame' },
            ].map(pos => (
              <button
                key={pos.id}
                type="button"
                onClick={() => alignFrame(pos.id as any)}
                className="px-2 py-1 rounded-lg border border-border/80 text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-all"
              >
                {pos.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Numerical Coordinate Fine-Tuning */}
      <div className="rounded-xl border border-border/60 bg-muted/20 p-3.5 space-y-3">
        <span className="text-xs font-bold text-foreground block">Precision Crop Box Coordinates:</span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>X Offset:</span>
              <span className="font-semibold text-foreground">{Math.round(box.x)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(0, 100 - Math.round(box.w))}
              value={Math.round(box.x)}
              onChange={e => {
                const val = parseInt(e.target.value) || 0;
                const clampedX = Math.max(0, Math.min(100 - box.w, val));
                updateCropBox({ ...box, x: clampedX });
              }}
              className="w-full accent-brand-gold cursor-pointer"
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>Y Offset:</span>
              <span className="font-semibold text-foreground">{Math.round(box.y)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(0, 100 - Math.round(box.h))}
              value={Math.round(box.y)}
              onChange={e => {
                const val = parseInt(e.target.value) || 0;
                const clampedY = Math.max(0, Math.min(100 - box.h, val));
                updateCropBox({ ...box, y: clampedY });
              }}
              className="w-full accent-brand-gold cursor-pointer"
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>Crop Width:</span>
              <span className="font-semibold text-foreground">{Math.round(box.w)}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              value={Math.round(box.w)}
              onChange={e => handleSliderW(parseInt(e.target.value) || 5)}
              className="w-full accent-brand-gold cursor-pointer"
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>Crop Height:</span>
              <span className="font-semibold text-foreground">{Math.round(box.h)}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              value={Math.round(box.h)}
              onChange={e => handleSliderH(parseInt(e.target.value) || 5)}
              className="w-full accent-brand-gold cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}





