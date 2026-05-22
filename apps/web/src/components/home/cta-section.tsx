'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';

export function CTASection() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-brand-indigo p-12 sm:p-20 text-center"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-brand-sapphire/20 to-brand-gold/10" />
          <div className="relative z-10">
            <Sparkles className="h-10 w-10 text-brand-gold mx-auto mb-6" />
            <h2 className="text-3xl sm:text-4xl font-bold text-white font-display">Ready to Transform Your Workflow?</h2>
            <p className="mt-4 text-lg text-white/70 max-w-2xl mx-auto">
              Join millions of users who trust SHIVARKAA CONVERT for fast, secure, and intelligent file processing.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button variant="gold" size="xl" className="w-full sm:w-auto" asChild>
                <Link href="/tools">
                  Start Converting Free <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="xl" className="w-full sm:w-auto border-white/20 text-white hover:bg-white/10" asChild>
                <Link href="/pricing">View Premium Plans</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

