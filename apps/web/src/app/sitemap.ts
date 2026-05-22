import { TOOLS } from '@/lib/tools';
import { SITE } from '@/lib/utils';

export default async function sitemap() {
  const staticPages = [
    { url: SITE.url, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 1.0 },
    { url: `${SITE.url}/tools`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: `${SITE.url}/pricing`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.8 },
    { url: `${SITE.url}/blog`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.7 },
  ];

  const toolPages = TOOLS.map(tool => ({
    url: `${SITE.url}/${tool.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: tool.popular ? 0.9 : 0.8,
  }));

  return [...staticPages, ...toolPages];
}

