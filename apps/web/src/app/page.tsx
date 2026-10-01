import { Hero } from '@/components/home/hero';
import { PopularTools } from '@/components/home/popular-tools';
import { AIFeatures } from '@/components/home/ai-features';
import { TrustSecurity } from '@/components/home/trust-security';
import { FAQ } from '@/components/home/faq';
import { CTASection } from '@/components/home/cta-section';
import { BlogPreview } from '@/components/home/blog-preview';
import { AdBanner } from '@/components/ads/ad-banner';
import { SITE } from '@/lib/utils';

export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdBanner format="leaderboard" />
      </div>
      <PopularTools />
      <AIFeatures />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdBanner format="in-feed" />
      </div>
      <TrustSecurity />
      <BlogPreview />
      <FAQ />
      <CTASection />


      {/* JSON-LD Organization Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: SITE.name,
            url: SITE.url,
            description: SITE.description,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Web',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
            publisher: {
              '@type': 'Organization',
              name: SITE.company,
              url: SITE.url,
            },
          }),
        }}
      />
    </>
  );
}

