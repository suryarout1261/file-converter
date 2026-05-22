import { Hero } from '@/components/home/hero';
import { PopularTools } from '@/components/home/popular-tools';
import { AIFeatures } from '@/components/home/ai-features';
import { TrustSecurity } from '@/components/home/trust-security';
import { FAQ } from '@/components/home/faq';
import { CTASection } from '@/components/home/cta-section';
import { BlogPreview } from '@/components/home/blog-preview';
import { SITE } from '@/lib/utils';

export default function HomePage() {
  return (
    <>
      <Hero />
      <PopularTools />
      <AIFeatures />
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

