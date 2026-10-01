'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';
import { ChevronDown, ChevronRight, Sparkles, Shield } from 'lucide-react';
import { FileDropzone } from '@/components/tools/file-dropzone';
import { ToolIcon } from '@/components/ui/tool-icon';
import { cn } from '@/lib/utils';
import type { Tool, IconName } from '@/lib/tools';

interface ToolPageClientProps {
  tool: Tool;
  relatedTools: Tool[];
  category: { label: string; iconName: IconName; color: string };
  faqData: { q: string; a: string }[];
}

export function ToolPageClient({ tool, relatedTools, category, faqData }: ToolPageClientProps) {
  const acceptMap: Record<string, string[]> = {};
  tool.inputFormats.forEach(ext => {
    const mime = extToMime(ext);
    if (mime) acceptMap[mime] = [ext];
  });

  return (
    <div className="py-12 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/tools" className="hover:text-foreground transition-colors">{category.label}</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground font-medium">{tool.title}</span>
        </nav>

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl mb-6" style={{ backgroundColor: `${category.color}15` }}>
            <ToolIcon name={tool.iconName} className="h-8 w-8" style={{ color: category.color }} />
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-foreground">{tool.title}</h1>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">{tool.description}. 100% free with no sign in required.</p>
          {tool.isAI && (
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-4 py-1.5 mt-4">
              <Sparkles className="h-3.5 w-3.5 text-brand-gold" />
              <span className="text-xs font-semibold text-brand-gold">AI-Powered • 100% Free</span>
            </div>
          )}
        </motion.div>

        {/* Dropzone */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <FileDropzone accept={acceptMap} toolSlug={tool.slug} toolTitle={tool.title} isAiTool={tool.isAI} />
        </motion.div>

        {/* Security banner */}
        <div className="flex items-center justify-center gap-6 mt-8 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><Shield className="h-3.5 w-3.5 text-brand-sapphire" /> Encrypted Transfer</span>
          <span>•</span>
          <span>Auto-Delete in 2h</span>
          <span>•</span>
          <span>No Sign In Required</span>
          <span>•</span>
          <span>Ad-Supported Free</span>
        </div>

        {/* SEO Content */}
        <section className="mt-24 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold font-display mb-4 text-foreground">How to use {tool.title} Online for Free</h2>
          <div className="space-y-4 text-muted-foreground text-sm leading-relaxed">
            <p>Using our free online {tool.title.toLowerCase()} tool is simple and takes just seconds:</p>
            <ol className="list-decimal list-inside space-y-2">
              <li>Upload your file by dragging and dropping or clicking the upload area above.</li>
              <li>Our native file2file365 engine automatically processes and converts your file.</li>
              <li>Download your converted file instantly — no email or account registration needed.</li>
            </ol>
            <p>file2file365 uses high-performance processing engines to deliver the highest quality {tool.title.toLowerCase()} conversions available online. All files are encrypted during transfer and automatically deleted from our servers within 2 hours.</p>
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold font-display mb-8 text-center">FAQ</h2>
          {faqData.map((faq, i) => (
            <FAQItem key={i} faq={faq} />
          ))}
        </section>

        {/* Related Tools */}
        {relatedTools.length > 0 && (
          <section className="mt-20">
            <h2 className="text-2xl font-bold font-display mb-8 text-center">Related Tools</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
              {relatedTools.map(rt => (
                <Link
                  key={rt.slug}
                  href={`/${rt.slug}`}
                  className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-5 text-center hover:border-brand-gold/30 hover:shadow-lg transition-all"
                >
                  <ToolIcon name={rt.iconName} className="h-6 w-6" style={{ color: category.color }} />
                  <span className="text-sm font-medium">{rt.title}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function FAQItem({ faq }: { faq: { q: string; a: string } }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between py-4 text-left">
        <span className="font-medium text-sm">{faq.q}</span>
        <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      <div className={cn('overflow-hidden transition-all duration-300', open ? 'max-h-32 pb-4' : 'max-h-0')}>
        <p className="text-sm text-muted-foreground">{faq.a}</p>
      </div>
    </div>
  );
}

function extToMime(ext: string): string {
  const map: Record<string, string> = {
    '.pdf': 'application/pdf',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.xls': 'application/vnd.ms-excel',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.ppt': 'application/vnd.ms-powerpoint',
    '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml',
    '.heic': 'image/heic', '.tiff': 'image/tiff',
    '.mp4': 'video/mp4', '.avi': 'video/x-msvideo', '.mkv': 'video/x-matroska', '.mov': 'video/quicktime', '.webm': 'video/webm',
    '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.flac': 'audio/flac', '.aac': 'audio/aac', '.m4a': 'audio/mp4',
    '.html': 'text/html', '.csv': 'text/csv', '.txt': 'text/plain',
    '.ipynb': 'application/json', '.json': 'application/json', '.zip': 'application/zip',
  };
  return map[ext] || 'application/octet-stream';
}
