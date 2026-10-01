'use client';

import Link from 'next/link';
import { Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function CheckoutPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg text-center">
        <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-10 sm:p-14 shadow-lg">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center mb-6 text-emerald-600 dark:text-emerald-400">
            <Sparkles className="h-8 w-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-foreground mb-3">
            No Payment Required!
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mb-8 leading-relaxed">
            file2file365 is 100% free with unlimited conversions for all 37 tools.
            <br />
            <strong className="text-foreground font-semibold">No sign in, no premium, all handled by ads.</strong>
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/tools">
              <Button variant="gold" size="lg" className="w-full sm:w-auto font-bold">
                Start Converting Now <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
