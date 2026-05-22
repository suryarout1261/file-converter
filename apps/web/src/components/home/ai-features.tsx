'use client';

import { motion } from 'framer-motion';
import { Sparkles, Brain, FileSearch, Languages } from 'lucide-react';

const features = [
  {
    icon: FileSearch,
    title: 'AI OCR Extraction',
    description: 'Extract text from scanned documents and images with industry-leading accuracy using advanced AI models.',
  },
  {
    icon: Brain,
    title: 'AI Document Summarizer',
    description: 'Get instant, intelligent summaries of lengthy PDFs and documents. Save hours of reading time.',
  },
  {
    icon: Sparkles,
    title: 'Smart File Detection',
    description: 'Our AI automatically detects file types, suggests optimal conversions, and recommends the best output settings.',
  },
  {
    icon: Languages,
    title: 'AI Document Analysis',
    description: 'Analyze resumes, invoices, and forms. Extract structured data with AI-powered understanding.',
  },
];

export function AIFeatures() {
  return (
    <section className="py-24 sm:py-32 bg-gradient-to-b from-brand-indigo/[0.03] to-transparent">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-4 py-1.5 mb-6">
            <Sparkles className="h-3.5 w-3.5 text-brand-gold" />
            <span className="text-xs font-medium text-brand-gold">Powered by AI</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-display">Beyond Simple Conversion</h2>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
            Our AI engine doesn&apos;t just convert files — it understands them. Extract data, summarize content, and transform documents intelligently.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="group rounded-2xl border border-border bg-card p-8 transition-all duration-300 hover:border-brand-gold/30 hover:shadow-xl hover:shadow-brand-gold/5"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gold/10 mb-5">
                <feature.icon className="h-6 w-6 text-brand-gold" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

