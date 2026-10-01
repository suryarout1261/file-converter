'use client';

import Link from 'next/link';
import { Sparkles, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SignUpPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg text-center">
        <div className="rounded-3xl border border-border bg-card p-10 sm:p-12 shadow-xl">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-sapphire to-brand-indigo flex items-center justify-center mb-6 text-white shadow-md">
            <Sparkles className="h-8 w-8 text-brand-gold" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-foreground mb-3">
            No Registration Needed!
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mb-6 leading-relaxed">
            Welcome to <strong className="text-foreground">file2file365</strong>. Everything is free, open, and instant without registration.
          </p>

          <div className="p-4 rounded-2xl bg-muted/60 border border-border text-xs text-muted-foreground text-left space-y-2 mb-8">
            <div className="flex items-center gap-2 text-foreground font-medium">
              <CheckCircle2 className="h-4 w-4 text-green-500" /> Unlimited daily conversions
            </div>
            <div className="flex items-center gap-2 text-foreground font-medium">
              <CheckCircle2 className="h-4 w-4 text-green-500" /> AI OCR, PDF Summary & Resume tools included
            </div>
            <div className="flex items-center gap-2 text-foreground font-medium">
              <CheckCircle2 className="h-4 w-4 text-green-500" /> Supported entirely by non-intrusive ads
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/tools">
              <Button variant="gold" size="lg" className="w-full sm:w-auto font-bold">
                Start Converting Free <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Go to Homepage
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
