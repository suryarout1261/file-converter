import { Metadata } from 'next';
import { Check, Sparkles, ArrowRight, ShieldCheck, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { SITE } from '@/lib/utils';
import { AdBanner } from '@/components/ads/ad-banner';

export const metadata: Metadata = {
  title: '100% Free Forever — No Sign In, No Premium',
  description: 'file2file365 is 100% free for everyone. No subscriptions, no sign-in required, all handled by privacy-safe ads.',
  alternates: { canonical: `${SITE.url}/pricing` },
};

export default function PricingPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 mb-6">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">100% Free Forever • Zero Subscription Fees</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-display text-foreground">
            No Sign In. No Premium.
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            All 37 tools, AI engines, batch processing, and 500MB uploads are completely free for all users — funded entirely by ads.
          </p>
        </div>

        <div className="max-w-2xl mx-auto mb-10">
          <AdBanner format="leaderboard" />
        </div>

        {/* Free Forever Feature Card */}
        <div className="max-w-3xl mx-auto rounded-3xl border-2 border-brand-gold/40 bg-gradient-to-b from-card to-muted/30 p-8 sm:p-12 shadow-xl shadow-brand-gold/5 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gold/15 mb-6 border border-brand-gold/30">
            <Sparkles className="h-8 w-8 text-brand-gold" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-foreground">Free Community Plan</h2>
          <p className="text-sm text-muted-foreground mt-2">Unlimited power with zero catches</p>

          <div className="my-8">
            <span className="text-5xl font-extrabold font-display text-foreground">$0</span>
            <span className="text-muted-foreground text-base ml-2">/ forever</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-left max-w-xl mx-auto mb-10">
            {[
              'Unlimited file conversions',
              'All 37 tools unlocked',
              'AI OCR & PDF Summarizer included',
              'AI Resume Audit Analyzer',
              'Up to 500MB file size limit',
              'Batch multi-file conversion',
              '256-bit SSL encrypted transfer',
              'Zero account registration needed',
            ].map(f => (
              <div key={f} className="flex items-center gap-3 text-sm">
                <Check className="h-4 w-4 text-green-500 shrink-0" />
                <span className="text-foreground font-medium">{f}</span>
              </div>
            ))}
          </div>

          <Link href="/tools">
            <Button variant="gold" size="xl" className="w-full sm:w-auto font-bold px-8 shadow-md">
              Start Using 37 Tools Free <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
