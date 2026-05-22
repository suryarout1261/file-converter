import { Metadata } from 'next';
import Link from 'next/link';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import { SITE } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Blog — Tips, Guides & Tutorials',
  description: 'Learn how to convert, compress, and optimize your files with our expert guides and tutorials.',
  alternates: { canonical: `${SITE.url}/blog` },
};

const blogPosts = [
  {
    slug: 'how-to-compress-pdf-without-losing-quality',
    title: 'How to Compress PDF Without Losing Quality',
    excerpt: 'Learn the best techniques to reduce PDF file size while maintaining document quality. Perfect for email attachments and web uploads.',
    category: 'PDF Tools',
    date: 'May 15, 2026',
    readTime: '5 min read',
    image: '📄',
  },
  {
    slug: 'best-free-pdf-to-word-converter-2026',
    title: 'Best Free PDF to Word Converter in 2026',
    excerpt: 'Compare the top PDF to Word converters available online. Discover which tools preserve formatting best and work fastest.',
    category: 'Guides',
    date: 'May 12, 2026',
    readTime: '7 min read',
    image: '🔄',
  },
  {
    slug: 'jpg-vs-png-when-to-use-which-format',
    title: 'JPG vs PNG: When to Use Which Format',
    excerpt: 'Understand the differences between JPG and PNG formats. Learn when to use each for websites, print, and social media.',
    category: 'Image Tools',
    date: 'May 10, 2026',
    readTime: '4 min read',
    image: '🖼️',
  },
  {
    slug: 'how-to-convert-mp4-to-mp3-online',
    title: 'How to Convert MP4 to MP3 Online — Complete Guide',
    excerpt: 'Extract audio from any video file in seconds. Our step-by-step guide covers the fastest and safest methods.',
    category: 'Video Tools',
    date: 'May 8, 2026',
    readTime: '4 min read',
    image: '🎬',
  },
  {
    slug: 'what-is-ocr-and-how-does-it-work',
    title: 'What is OCR and How Does It Work?',
    excerpt: 'Optical Character Recognition explained simply. Learn how AI extracts text from images and scanned documents.',
    category: 'AI Tools',
    date: 'May 5, 2026',
    readTime: '6 min read',
    image: '🤖',
  },
  {
    slug: 'merge-pdf-files-online-free',
    title: 'How to Merge PDF Files Online for Free',
    excerpt: 'Combine multiple PDFs into one document effortlessly. No software installation needed — works directly in your browser.',
    category: 'PDF Tools',
    date: 'May 3, 2026',
    readTime: '3 min read',
    image: '📑',
  },
];

export default function BlogPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display">Blog & Guides</h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Expert tips, tutorials, and guides to help you work smarter with your files.
          </p>
        </div>

        {/* Blog Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogPosts.map(post => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group rounded-2xl border border-border bg-card p-6 hover:border-brand-gold/50 hover:shadow-lg hover:shadow-brand-gold/5 transition-all duration-300"
            >
              <div className="text-4xl mb-4">{post.image}</div>
              <span className="inline-block text-xs font-medium text-brand-gold bg-brand-gold/10 px-2.5 py-1 rounded-full mb-3">
                {post.category}
              </span>
              <h2 className="text-lg font-bold mb-2 group-hover:text-brand-gold transition-colors line-clamp-2">
                {post.title}
              </h2>
              <p className="text-sm text-muted-foreground mb-4 line-clamp-3">{post.excerpt}</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{post.date}</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{post.readTime}</span>
              </div>
              <div className="mt-4 flex items-center gap-1 text-sm font-medium text-brand-gold opacity-0 group-hover:opacity-100 transition-opacity">
                Read more <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

