'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  {
    q: 'Is file2file365 completely free to use?',
    a: 'Yes! file2file365 is 100% free with unlimited conversions for all 37 tools. Our service tagline is "No sign in, no premium, all handled by ads." We are fully funded by privacy-safe non-intrusive advertisements.',
  },
  {
    q: 'Do I need to create an account or sign in?',
    a: 'No sign in or account registration is ever required! You can drag and drop your files and convert them immediately without providing your email address or personal details.',
  },
  {
    q: 'Are my files safe and secure?',
    a: 'Absolutely. All transfers are encrypted with 256-bit SSL encryption. Uploaded and converted files are processed in secure memory buffers and automatically deleted from our servers within 2 hours.',
  },
  {
    q: 'What is the maximum file size limit?',
    a: 'Every user gets a generous 500MB file size limit for all 37 tools free of charge.',
  },
  {
    q: 'Can I convert multiple files at once (batch processing)?',
    a: 'Yes! Multi-file tools such as Merge PDF, JPG to PDF, and Image Compressor allow batch uploading and simultaneous conversion for free.',
  },
  {
    q: 'Which tools and formats are available?',
    a: 'We offer 37 functional tools covering PDF (16 tools), Images (9 tools), Video & Audio (5 tools), Spreadsheets & Documents (4 tools), and AI Intelligence (3 tools).',
  },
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
        <span className="font-semibold text-sm sm:text-base text-foreground">{faq.q}</span>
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
    <section className="py-20 sm:py-28 bg-card/20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-foreground">Frequently Asked Questions</h2>
          <p className="mt-3 text-sm text-muted-foreground">Everything you need to know about file2file365 free conversion engine.</p>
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
