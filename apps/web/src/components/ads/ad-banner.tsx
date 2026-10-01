'use client';

import { Sparkles, Megaphone, ExternalLink, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdBannerProps {
  format?: 'leaderboard' | 'rectangle' | 'in-feed' | 'sticky-bottom';
  className?: string;
}

export function AdBanner({ format = 'leaderboard', className }: AdBannerProps) {
  if (format === 'sticky-bottom') {
    return (
      <div className={cn('w-full border-t border-border/60 bg-card/90 backdrop-blur-md py-2 px-4 shadow-sm z-30', className)}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="inline-block px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold text-[10px] tracking-wider uppercase">Advertisement</span>
            <span className="font-medium text-foreground">file2file365 is 100% Free & Unlimited — Supported by our Sponsors</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden md:inline text-muted-foreground">No Sign In • No Premium • Unlimited Use</span>
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (format === 'rectangle') {
    return (
      <div className={cn('relative overflow-hidden rounded-2xl border border-border/80 bg-gradient-to-br from-card to-muted/40 p-5 shadow-sm', className)}>
        <div className="flex items-center justify-between mb-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
          <span>Sponsored</span>
          <span className="px-1.5 py-0.5 rounded bg-muted">Ad 300x250</span>
        </div>
        <div className="space-y-3">
          <div className="h-28 rounded-xl bg-gradient-to-tr from-brand-sapphire/20 via-brand-indigo/10 to-brand-gold/20 flex flex-col items-center justify-center p-4 text-center border border-border/50">
            <Sparkles className="h-6 w-6 text-brand-gold mb-1.5 animate-bounce" />
            <p className="text-sm font-bold text-foreground">Ultra-Fast Cloud Storage & Tools</p>
            <p className="text-xs text-muted-foreground">Powering file2file365 free conversions</p>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Support our free service! Experience zero subscription fees, no sign in, and zero file size restrictions.
          </p>
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] font-medium text-brand-gold">Ad by file2file365 Partner</span>
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground">
              Learn more <ExternalLink className="h-3 w-3" />
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (format === 'in-feed') {
    return (
      <div className={cn('relative overflow-hidden rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm p-4 my-6 shadow-sm', className)}>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-brand-gold/10 flex items-center justify-center shrink-0 border border-brand-gold/20">
              <Megaphone className="h-5 w-5 text-brand-gold" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold text-[10px] uppercase">Sponsored</span>
                <span className="text-sm font-semibold text-foreground">100% Free Conversion Service</span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">No login or credit card required. file2file365 keeps all 37 tools completely free via ads.</p>
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-medium">Safe & Verified</span>
            <ShieldCheck className="h-4 w-4 text-green-500" />
          </div>
        </div>
      </div>
    );
  }

  // Default: Leaderboard
  return (
    <div className={cn('w-full max-w-5xl mx-auto my-6', className)}>
      <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-gradient-to-r from-card via-muted/30 to-card p-4 sm:p-5 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/80">Advertisement</span>
          <span className="text-[10px] text-muted-foreground">Supported by Ads • Always Free</span>
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-4 text-left">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-brand-sapphire to-brand-indigo flex items-center justify-center text-white shrink-0 shadow-sm">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm sm:text-base font-bold text-foreground">file2file365 — No Sign In. No Premium. 100% Free.</p>
              <p className="text-xs text-muted-foreground mt-0.5">All 37 tools are completely free with zero limits, supported entirely by privacy-safe ads.</p>
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-3">
            <div className="px-3.5 py-1.5 rounded-xl bg-muted/80 border border-border text-xs font-semibold text-foreground flex items-center gap-1.5">
              <span>Unlimited Free Access</span>
              <div className="h-2 w-2 rounded-full bg-green-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
