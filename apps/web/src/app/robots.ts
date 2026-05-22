import { SITE } from '@/lib/utils';

export default function robots() {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/api/', '/dashboard/', '/admin/'] },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}

