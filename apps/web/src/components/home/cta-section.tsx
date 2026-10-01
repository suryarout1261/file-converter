'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles, Layers } from 'lucide-react';
import Link from 'next/link';

export function CTASection() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-brand-indigo via-brand-sapphire to-brand-indigo p-10 sm:p-16 text-center shadow-xl"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-brand-sapphire/30 to-brand-gold/15" />
          <div className="relative z-10">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md mb-6 border border-white/20">
              <Sparkles className="h-7 w-7 text-brand-gold" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-display">
              Convert Files Freely Anytime, Anywhere
            </h2>
            <p className="mt-4 text-base sm:text-lg text-white/85 max-w-2xl mx-auto">
              No sign in, no premium, all handled by ads. Experience the fastest and cleanest online file operating system.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button variant="gold" size="xl" className="w-full sm:w-auto font-bold shadow-lg" asChild>
                <Link href="/tools">
                  Explore All 37 Free Tools <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
