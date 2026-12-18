import type { MetadataRoute } from 'next';
import { getAllWork } from '@/lib/work-content';
import { SITE_URL } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items = await getAllWork();

  return [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: 'monthly' },
    ...items.map(item => ({
      url: `${SITE_URL}${item.url}`,
      lastModified: item.date ? new Date(item.date) : new Date(),
      changeFrequency: 'yearly' as const,
    })),
  ];
}
