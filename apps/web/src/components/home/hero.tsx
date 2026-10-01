'use client';

import { motion } from 'framer-motion';
import { Upload, Sparkles, ShieldCheck, ArrowRight, CheckCircle2, Info, FileCheck, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToolSearch } from '@/components/tools/tool-search';
import Link from 'next/link';

const floatingFiles = [
  { label: 'PDF', color: '#E74C3C', x: -140, y: -50 },
  { label: 'DOCX', color: '#2E86C1', x: 150, y: -30 },
  { label: 'JPG', color: '#F39C12', x: -110, y: 60 },
  { label: 'MP4', color: '#8E44AD', x: 130, y: 80 },
  { label: 'PNG', color: '#27AE60', x: -70, y: -95 },
  { label: 'XLSX', color: '#16A085', x: 90, y: -85 },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-16 pb-24 sm:pt-24 sm:pb-32">
      {/* Background gradient */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-sapphire/5 via-transparent to-transparent" />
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
            className="inline-flex items-center gap-2 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-4 py-1.5 mb-6"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand-gold" />
            <span className="text-xs font-semibold text-brand-gold">file2file365 • Universal Online File Converter</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight font-display text-foreground"
          >
            Convert Any File to Any Format.
            <br />
            <span className="bg-gradient-to-r from-brand-sapphire via-brand-indigo to-brand-gold bg-clip-text text-transparent">
              Online File Conversion Suite
            </span>
          </motion.h1>

          {/* About, Terms, Contact & Policy SEO Area */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-6 max-w-3xl mx-auto text-center"
          >
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              Universal online file transformation suite supporting 37+ formats with enterprise privacy, end-to-end browser encryption, and instant automated processing.
            </p>

            {/* SEO Quick Links */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm font-medium">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-card border border-border/80 text-foreground hover:border-brand-sapphire/50 hover:text-brand-sapphire transition-all shadow-sm"
                title="Learn about file2file365"
              >
                <Info className="h-3.5 w-3.5 text-brand-sapphire" />
                <span>About Us</span>
              </Link>
              <Link
                href="/terms"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-card border border-border/80 text-foreground hover:border-brand-sapphire/50 hover:text-brand-sapphire transition-all shadow-sm"
                title="Read our Terms of Service"
              >
                <FileCheck className="h-3.5 w-3.5 text-brand-gold" />
                <span>Terms of Service</span>
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-card border border-border/80 text-foreground hover:border-brand-sapphire/50 hover:text-brand-sapphire transition-all shadow-sm"
                title="Contact customer support"
              >
                <Mail className="h-3.5 w-3.5 text-emerald-500" />
                <span>Contact Support</span>
              </Link>
              <Link
                href="/privacy"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-card border border-border/80 text-foreground hover:border-brand-sapphire/50 hover:text-brand-sapphire transition-all shadow-sm"
                title="Read our Privacy Policy"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-blue-500" />
                <span>Privacy Policy</span>
              </Link>
            </div>
          </motion.div>

          {/* Quick value props */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs sm:text-sm text-muted-foreground"
          >
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <CheckCircle2 className="h-4 w-4 text-green-500" /> 37 Free Tools
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <CheckCircle2 className="h-4 w-4 text-green-500" /> Unlimited Conversions
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <CheckCircle2 className="h-4 w-4 text-green-500" /> 500MB Upload Size
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <ShieldCheck className="h-4 w-4 text-brand-sapphire" /> Encrypted & Private
            </span>
          </motion.div>

          {/* Interactive Tool Search Bar with Search Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-8 mb-6"
          >
            <ToolSearch />
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button variant="outline" size="lg" className="w-full sm:w-auto font-medium" asChild>
              <Link href="/tools">
                <Upload className="mr-2 h-4 w-4 text-brand-sapphire" />
                Browse All 37 Tools
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </motion.div>

          {/* Floating file badges */}
          <div className="relative mt-16 h-28 hidden lg:block">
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
            transition={{ duration: 0.5, delay: 0.7 }}
            className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-3xl mx-auto text-center border-t border-border pt-8"
          >
            {[
              { value: '37 Tools', label: 'All 100% Free' },
              { value: '$0.00', label: 'No Subscriptions' },
              { value: 'Instant', label: 'No Account Required' },
              { value: '500 MB', label: 'Max File Size' },
            ].map(stat => (
              <div key={stat.label}>
                <div className="text-xl sm:text-2xl font-bold font-display text-foreground">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
