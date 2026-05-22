import { Sparkles, Globe, Shield, Zap, Users, Heart } from 'lucide-react';

export const metadata = { title: 'About Us' };

export default function AboutPage() {
  return (
    <div className="min-h-[80vh] px-4 py-16">
      <div className="mx-auto max-w-4xl">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold font-display mb-4">About SHIVARKAA DIGITAL</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            We&apos;re building the future of file management — an AI-powered platform that makes document conversion instant, intelligent, and accessible to everyone.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="rounded-2xl border border-border bg-card p-8">
            <Sparkles className="h-8 w-8 text-brand-gold mb-4" />
            <h3 className="text-xl font-semibold mb-3">Our Mission</h3>
            <p className="text-muted-foreground leading-relaxed">
              To eliminate the friction of file conversion and document management. We believe everyone deserves fast, secure, and intelligent tools to work with their files — without expensive software or technical knowledge.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-8">
            <Globe className="h-8 w-8 text-brand-gold mb-4" />
            <h3 className="text-xl font-semibold mb-3">Global Reach</h3>
            <p className="text-muted-foreground leading-relaxed">
              Serving millions of users across 190+ countries. Our infrastructure is distributed across multiple continents for blazing-fast conversions no matter where you are.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-6 mb-16">
          <div className="text-center p-6">
            <div className="text-3xl font-bold text-brand-gold mb-1">10M+</div>
            <div className="text-sm text-muted-foreground">Files Converted</div>
          </div>
          <div className="text-center p-6">
            <div className="text-3xl font-bold text-brand-gold mb-1">190+</div>
            <div className="text-sm text-muted-foreground">Countries Served</div>
          </div>
          <div className="text-center p-6">
            <div className="text-3xl font-bold text-brand-gold mb-1">99.9%</div>
            <div className="text-sm text-muted-foreground">Uptime</div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-8 mb-16">
          <h2 className="text-2xl font-bold font-display mb-6">Our Values</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="flex gap-3">
              <Shield className="h-5 w-5 text-brand-gold mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">Privacy First</h4>
                <p className="text-sm text-muted-foreground">Files are encrypted and automatically deleted. We never access your content.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Zap className="h-5 w-5 text-brand-gold mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">Speed Obsessed</h4>
                <p className="text-sm text-muted-foreground">Our infrastructure is optimized for instant results with parallel processing.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Users className="h-5 w-5 text-brand-gold mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">User Focused</h4>
                <p className="text-sm text-muted-foreground">Every feature is designed with the user experience as the top priority.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Heart className="h-5 w-5 text-brand-gold mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">Accessible to All</h4>
                <p className="text-sm text-muted-foreground">Free tools for everyone. Premium for power users who need more.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-bold font-display mb-4">The Team</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            SHIVARKAA DIGITAL is a product studio focused on building premium SaaS tools. Our team combines expertise in AI, cloud infrastructure, and product design to create tools people love.
          </p>
        </div>
      </div>
    </div>
  );
}

