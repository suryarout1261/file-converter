import { Metadata } from 'next';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SITE } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Pricing — Free & Premium Plans',
  description: 'Convert files for free or upgrade to Premium for unlimited conversions, AI tools, no ads, and priority processing.',
  alternates: { canonical: `${SITE.url}/pricing` },
};

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for occasional file conversions.',
    features: [
      '10 conversions per day',
      'Max 25MB file size',
      'Standard processing speed',
      'Basic tools access',
      'Ad-supported',
    ],
    cta: 'Get Started Free',
    variant: 'outline' as const,
  },
  {
    name: 'Premium',
    price: '$9',
    period: '/month',
    description: 'For power users and professionals.',
    popular: true,
    features: [
      'Unlimited conversions',
      'Max 500MB file size',
      'Priority processing',
      'All AI tools included',
      'No ads',
      'Batch processing',
      'Conversion history',
      'Priority support',
    ],
    cta: 'Start Premium Trial',
    variant: 'gold' as const,
  },
  {
    name: 'Premium Yearly',
    price: '$79',
    period: '/year',
    description: 'Best value — save 27%.',
    features: [
      'Everything in Premium',
      'Save $29/year',
      'Early access to new features',
      'API access (coming soon)',
    ],
    cta: 'Get Yearly Plan',
    variant: 'sapphire' as const,
  },
];

export default function PricingPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display">Simple, Transparent Pricing</h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Start for free. Upgrade when you need more power.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map(plan => (
            <div
              key={plan.name}
              className={`relative rounded-2xl border p-8 ${
                plan.popular ? 'border-brand-gold shadow-xl shadow-brand-gold/10 scale-105' : 'border-border bg-card'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-gold px-4 py-1 text-xs font-bold text-white">
                  Most Popular
                </span>
              )}
              <h3 className="text-xl font-bold">{plan.name}</h3>
              <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
              <div className="mt-6 mb-8">
                <span className="text-4xl font-extrabold font-display">{plan.price}</span>
                <span className="text-muted-foreground text-sm ml-1">{plan.period}</span>
              </div>
              <Button variant={plan.variant} size="lg" className="w-full mb-8">{plan.cta}</Button>
              <ul className="space-y-3">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-3 text-sm">
                    <Check className="h-4 w-4 text-brand-gold mt-0.5 flex-shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

