'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CreditCard, Shield, Check, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';

export default function CheckoutPage() {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [name, setName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [plan] = useState('Premium Monthly');
  const [price] = useState('$9/month');
  const { user, upgradeToPremium, signIn } = useAuth();

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    // Simulated payment processing
    await new Promise(resolve => setTimeout(resolve, 2500));
    if (!user) {
      signIn(name + '@shivarkaa.com', name);
    }
    upgradeToPremium();
    setSuccess(true);
    setIsProcessing(false);
  };

  if (success) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md text-center">
          <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-10">
            <div className="mx-auto w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-6">
              <Check className="h-8 w-8 text-green-500" />
            </div>
            <h1 className="text-2xl font-bold font-display mb-2">Payment Successful!</h1>
            <p className="text-muted-foreground mb-6">Welcome to Shivarkaa Premium. Enjoy unlimited conversions and AI tools.</p>
            <Link href="/"><Button variant="gold" size="lg">Start Converting</Button></Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold font-display">Upgrade to Premium</h1>
          <p className="text-muted-foreground mt-2">Unlock unlimited conversions and AI-powered tools</p>
        </div>

        <div className="grid gap-6">
          {/* Order Summary */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-semibold mb-4">Order Summary</h2>
            <div className="flex justify-between items-center py-3 border-b border-border">
              <div>
                <p className="font-medium">{plan}</p>
                <p className="text-sm text-muted-foreground">Billed monthly</p>
              </div>
              <p className="font-bold text-lg">{price}</p>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-brand-gold" />Unlimited conversions</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-brand-gold" />All AI tools included</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-brand-gold" />No ads, priority processing</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-brand-gold" />500MB max file size</li>
            </ul>
          </div>

          {/* Payment Form */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-2 mb-6">
              <CreditCard className="h-5 w-5 text-brand-gold" />
              <h2 className="font-semibold">Payment Details</h2>
              <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
                <Lock className="h-3 w-3" /> Secure
              </div>
            </div>

            <form onSubmit={handlePayment} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Cardholder Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full rounded-lg border border-border bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Card Number</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={e => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim())}
                  placeholder="4242 4242 4242 4242"
                  className="w-full rounded-lg border border-border bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Expiry</label>
                  <input
                    type="text"
                    value={expiry}
                    onChange={e => setExpiry(e.target.value.replace(/\D/g, '').slice(0, 4).replace(/^(.{2})/, '$1/'))}
                    placeholder="12/28"
                    className="w-full rounded-lg border border-border bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">CVC</label>
                  <input
                    type="text"
                    value={cvc}
                    onChange={e => setCvc(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder="123"
                    className="w-full rounded-lg border border-border bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50"
                    required
                  />
                </div>
              </div>

              <Button type="submit" variant="gold" size="lg" className="w-full" disabled={isProcessing}>
                {isProcessing ? 'Processing payment...' : `Pay ${price}`}
              </Button>
            </form>

            {/* Demo Notice */}
            <div className="mt-4 rounded-lg bg-brand-gold/5 border border-brand-gold/20 p-3 text-center">
              <p className="text-xs text-muted-foreground">
                <strong className="text-brand-gold">Demo Mode:</strong> Use card 4242 4242 4242 4242, any expiry & CVC
              </p>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Shield className="h-3.5 w-3.5" />
              <span>256-bit SSL encryption. Your payment is secure.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

