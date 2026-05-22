import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { TOOLS } from '@/lib/tools';
import { SITE } from '@/lib/utils';

const footerSections = [
  {
    title: 'PDF Tools',
    links: [
      { label: 'PDF to Word', href: '/pdf-to-word' },
      { label: 'Word to PDF', href: '/word-to-pdf' },
      { label: 'Merge PDF', href: '/merge-pdf' },
      { label: 'Compress PDF', href: '/compress-pdf' },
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
      { label: 'Remove Background', href: '/remove-background' },
      { label: 'Resize Image', href: '/resize-image' },
      { label: 'WebP Converter', href: '/webp-converter' },
    ],
  },
  {
    title: 'More Tools',
    links: [
      { label: 'MP4 to MP3', href: '/mp4-to-mp3' },
      { label: 'Video Compressor', href: '/video-compressor' },
      { label: 'MP3 Converter', href: '/mp3-converter' },
      { label: 'Excel to PDF', href: '/excel-to-pdf' },
      { label: 'PPT to PDF', href: '/ppt-to-pdf' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Blog', href: '/blog' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Contact', href: '/contact' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-indigo">
                <Sparkles className="h-5 w-5 text-brand-gold" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold leading-tight font-display">SHIVARKAA</span>
                <span className="text-[10px] font-medium leading-tight tracking-widest text-brand-gold uppercase">Convert</span>
              </div>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              AI-powered file conversion platform. Convert, compress, and transform your files instantly.
            </p>
          </div>

          {footerSections.map(section => (
            <div key={section.title}>
              <h4 className="text-sm font-semibold mb-4">{section.title}</h4>
              <ul className="space-y-2.5">
                {section.links.map(link => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} {SITE.company}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Privacy</Link>
            <Link href="/terms" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Terms</Link>
            <Link href="/sitemap.xml" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

