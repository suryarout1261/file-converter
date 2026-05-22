'use client';

import { motion } from 'framer-motion';
import { Upload, Sparkles, Zap, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const floatingFiles = [
  { label: 'PDF', color: '#E74C3C', x: -120, y: -60 },
  { label: 'DOCX', color: '#2E86C1', x: 140, y: -40 },
  { label: 'JPG', color: '#F39C12', x: -100, y: 50 },
  { label: 'MP4', color: '#8E44AD', x: 120, y: 70 },
  { label: 'PNG', color: '#27AE60', x: -60, y: -90 },
  { label: 'XLSX', color: '#16A085', x: 80, y: -80 },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-20 pb-32 sm:pt-32 sm:pb-40">
      {/* Background gradient */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-indigo/5 via-transparent to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-brand-sapphire/5 blur-3xl" />
        <div className="absolute top-1/4 right-1/4 h-[400px] w-[400px] rounded-full bg-brand-gold/5 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-4 py-1.5 mb-8"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand-gold" />
            <span className="text-xs font-medium text-brand-gold">AI-Powered File Intelligence</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight font-display"
          >
            Convert Anything.
            <br />
            <span className="bg-gradient-to-r from-brand-sapphire via-brand-indigo to-brand-gold bg-clip-text text-transparent">
              Instantly.
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-6 max-w-2xl mx-auto text-lg sm:text-xl text-muted-foreground leading-relaxed"
          >
            AI-powered file conversion and document tools built for modern workflows.
            PDF, images, videos, and 50+ formats — all in one platform.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button variant="gold" size="xl" className="w-full sm:w-auto group" asChild>
              <Link href="/tools">
              <Upload className="mr-2 h-5 w-5" />
              Upload & Convert
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button variant="outline" size="xl" className="w-full sm:w-auto" asChild>
              <Link href="/tools">Explore All Tools</Link>
            </Button>
          </motion.div>

          {/* Floating file badges */}
          <div className="relative mt-20 h-32 hidden lg:block">
            {floatingFiles.map((file, i) => (
              <motion.div
                key={file.label}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.5 + i * 0.1 }}
                className="absolute left-1/2 top-1/2 animate-float"
                style={{ marginLeft: file.x, marginTop: file.y, animationDelay: `${i * 0.5}s` }}
              >
                <div
                  className="rounded-xl px-4 py-2 text-xs font-bold text-white shadow-lg backdrop-blur"
                  style={{ backgroundColor: file.color }}
                >
                  .{file.label}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="mt-16 flex items-center justify-center gap-12 text-center"
          >
            {[
              { value: '50+', label: 'File Formats' },
              { value: '10M+', label: 'Files Converted' },
              { value: '<3s', label: 'Avg Speed' },
              { value: '256-bit', label: 'Encryption' },
            ].map(stat => (
              <div key={stat.label}>
                <div className="text-2xl font-bold font-display">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

