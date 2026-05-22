import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getToolBySlug, TOOLS, getToolsByCategory, TOOL_CATEGORIES } from '@/lib/tools';
import { SITE } from '@/lib/utils';
import { ToolPageClient } from './tool-page-client';

// Generate static params for all tools
export async function generateStaticParams() {
  return TOOLS.map(tool => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};

  const title = `${tool.title} — Free Online ${tool.title} Tool`;
  const description = `${tool.description}. Fast, secure, and free. No registration required. Powered by AI.`;

  return {
    title,
    description,
    keywords: [tool.slug.replace(/-/g, ' '), tool.title, `free ${tool.title.toLowerCase()}`, `online ${tool.title.toLowerCase()}`, 'file converter'],
    openGraph: {
      title,
      description,
      url: `${SITE.url}/${slug}`,
      type: 'website',
    },
    alternates: { canonical: `${SITE.url}/${slug}` },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const relatedTools = getToolsByCategory(tool.category).filter(t => t.slug !== slug).slice(0, 4);
  const category = TOOL_CATEGORIES[tool.category];

  const faqData = [
    { q: `Is ${tool.title} free?`, a: `Yes! ${tool.title} is completely free for basic use. Premium users get unlimited conversions, faster processing, and no ads.` },
    { q: `Is it safe to use ${tool.title}?`, a: 'Absolutely. All files are encrypted during transfer, processed securely, and automatically deleted within 2 hours.' },
    { q: 'Do I need to create an account?', a: 'No registration required for basic conversions. Create a free account to access conversion history and more features.' },
    { q: `How fast is ${tool.title}?`, a: 'Most conversions complete in under 3 seconds. Large files may take slightly longer depending on size and complexity.' },
  ];

  return (
    <>
      <ToolPageClient tool={tool} relatedTools={relatedTools} category={category} faqData={faqData} />

      {/* JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: tool.title,
            url: `${SITE.url}/${slug}`,
            description: tool.description,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Web',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            publisher: { '@type': 'Organization', name: SITE.company },
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
              { '@type': 'ListItem', position: 2, name: category.label, item: `${SITE.url}/tools` },
              { '@type': 'ListItem', position: 3, name: tool.title, item: `${SITE.url}/${slug}` },
            ],
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqData.map(f => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          }),
        }}
      />
    </>
  );
}

