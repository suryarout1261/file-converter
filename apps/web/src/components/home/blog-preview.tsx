'use client';

import Link from 'next/link';
import { ArrowRight, Calendar } from 'lucide-react';

const posts = [
  { slug: 'how-to-compress-pdf-without-losing-quality', title: 'How to Compress PDF Without Losing Quality', category: 'PDF Tools', date: 'May 15, 2026' },
  { slug: 'best-free-pdf-to-word-converter-2026', title: 'Best Free PDF to Word Converter in 2026', category: 'Guides', date: 'May 12, 2026' },
  { slug: 'jpg-vs-png-when-to-use-which-format', title: 'JPG vs PNG: When to Use Which Format', category: 'Image Tools', date: 'May 10, 2026' },
];

export function BlogPreview() {
  return (
    <section className="py-20 sm:py-28 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold font-display">From the Blog</h2>
            <p className="text-muted-foreground mt-2">Tips, guides, and tutorials for working with files.</p>
          </div>
          <Link href="/blog" className="hidden sm:flex items-center gap-1 text-sm font-medium text-brand-gold hover:underline">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {posts.map(post => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group rounded-2xl border border-border bg-card p-6 hover:border-brand-gold/50 hover:shadow-lg transition-all"
            >
              <span className="text-xs font-medium text-brand-gold bg-brand-gold/10 px-2.5 py-1 rounded-full">
                {post.category}
              </span>
              <h3 className="text-lg font-bold mt-4 mb-3 group-hover:text-brand-gold transition-colors line-clamp-2">
                {post.title}
              </h3>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />{post.date}
              </span>
            </Link>
          ))}
        </div>

        <div className="sm:hidden mt-8 text-center">
          <Link href="/blog" className="text-sm font-medium text-brand-gold">View all posts →</Link>
        </div>
      </div>
    </section>
  );
}

