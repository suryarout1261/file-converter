import Link from 'next/link';
import { Sparkles, ShieldCheck, Heart } from 'lucide-react';
import { Logo } from '@/components/ui/logo';
import { SITE } from '@/lib/utils';

const footerSections = [
  {
    title: 'PDF Tools',
    links: [
      { label: 'PDF to Word', href: '/pdf-to-word' },
      { label: 'Word to PDF', href: '/word-to-pdf' },
      { label: 'Merge PDF', href: '/merge-pdf' },
      { label: 'Compress PDF', href: '/compress-pdf' },
      { label: 'Compress File', href: '/compress-file' },
      { label: 'Split PDF', href: '/split-pdf' },
      { label: 'JPG to PDF', href: '/jpg-to-pdf' },
      { label: 'PDF to JPG', href: '/pdf-to-jpg' },
      { label: 'OCR PDF', href: '/ocr-pdf' },
    ],
  },
  {
    title: 'Image Tools',
    links: [
      { label: 'JPG to PNG', href: '/jpg-to-png' },
      { label: 'PNG to JPG', href: '/png-to-jpg' },
      { label: 'Image Compressor', href: '/image-compressor' },
      { label: 'Resize Image', href: '/resize-image' },
      { label: 'WebP Converter', href: '/webp-converter' },
      { label: 'SVG to PNG', href: '/svg-to-png' },
    ],
  },
  {
    title: 'Video & Audio',
    links: [
      { label: 'MP4 to MP3', href: '/mp4-to-mp3' },
      { label: 'Video Compressor', href: '/video-compressor' },
      { label: 'Video Converter', href: '/video-converter' },
      { label: 'MP3 Converter', href: '/mp3-converter' },
    ],
  },
  {
    title: 'Spreadsheets & AI',
    links: [
      { label: 'Excel to PDF', href: '/excel-to-pdf' },
      { label: 'PPT to PDF', href: '/ppt-to-pdf' },
      { label: 'CSV to Excel', href: '/csv-to-excel' },
      { label: 'AI OCR Extraction', href: '/ai-ocr' },
      { label: 'AI PDF Summarizer', href: '/ai-pdf-summary' },
      { label: 'AI Resume Analyzer', href: '/ai-resume-analyzer' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Logo size="md" href="/" className="mb-4" />
            <p className="text-xs text-muted-foreground leading-relaxed mb-4">
              All 37 tools are 100% free with unlimited conversions. No sign in, no premium, all handled by ads.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted border border-border text-[11px] font-medium text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-green-500" /> Safe & Auto-Deleted in 2h
            </div>
            <div className="mt-3">
              <a
                href="mailto:suryaprasadrout1261@gmail.com"
                className="text-xs text-muted-foreground hover:text-brand-gold transition-colors block"
              >
                suryaprasadrout1261@gmail.com
              </a>
            </div>
          </div>

          {footerSections.map(section => (
            <div key={section.title}>
              <h4 className="text-sm font-semibold mb-4 text-foreground">{section.title}</h4>
              <ul className="space-y-2.5">
                {section.links.map(link => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {SITE.name}. Tagline: No sign in, no premium, all handled by ads.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Terms of Service</Link>
            <Link href="/about" className="text-xs text-muted-foreground hover:text-foreground transition-colors">About Us</Link>
            <Link href="/contact" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
