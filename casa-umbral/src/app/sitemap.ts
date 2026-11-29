import type { MetadataRoute } from 'next';
import { siteConfig } from '@/site.config';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteConfig.seo.indexing) {
    return [];
  }

  const baseUrl = siteConfig.url.replace(/\/$/, '');
  return [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
  ];
}

