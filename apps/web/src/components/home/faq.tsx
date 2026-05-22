'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  { q: 'Is SHIVARKAA CONVERT free to use?', a: 'Yes! Our free plan includes daily conversions with generous file size limits. Premium users enjoy unlimited conversions, faster processing, no ads, and access to AI-powered tools.' },
  { q: 'Are my files secure?', a: 'Absolutely. All uploads are encrypted with 256-bit SSL. Files are processed in isolated environments and automatically deleted within 2 hours. We are fully GDPR compliant.' },
  { q: 'What file formats are supported?', a: 'We support 50+ file formats including PDF, Word, Excel, PowerPoint, JPG, PNG, WebP, MP4, MP3, and many more. New formats are added regularly.' },
  { q: 'How does the AI-powered conversion work?', a: 'Our AI engine intelligently analyzes your files to optimize conversions. It powers OCR text extraction, document summarization, smart compression, and background removal with state-of-the-art accuracy.' },
  { q: 'What is the maximum file size?', a: 'Free users can upload files up to 25MB. Premium users enjoy uploads up to 500MB with batch processing capabilities.' },
  { q: 'Can I convert multiple files at once?', a: 'Yes! Premium users can batch process multiple files simultaneously. Free users can convert files one at a time.' },
];

function FAQItem({ faq, index }: { faq: typeof faqs[0]; index: number }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className="border-b border-border"
    >
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-5 text-left"
      >
        <span className="font-medium text-sm">{faq.q}</span>
        <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      <div className={cn('overflow-hidden transition-all duration-300', open ? 'max-h-40 pb-5' : 'max-h-0')}>
        <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
      </div>
    </motion.div>
  );
}

export function FAQ() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold font-display">Frequently Asked Questions</h2>
        </motion.div>

        <div>
          {faqs.map((faq, i) => (
            <FAQItem key={i} faq={faq} index={i} />
          ))}
        </div>
      </div>

      {/* JSON-LD FAQ Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map(faq => ({
              '@type': 'Question',
              name: faq.q,
              acceptedAnswer: { '@type': 'Answer', text: faq.a },
            })),
          }),
        }}
      />
    </section>
  );
}

