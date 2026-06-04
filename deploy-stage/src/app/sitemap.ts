import type { MetadataRoute } from 'next';

import { getBaseUrl } from '@/lib/base-url';
import { listLinks } from '@/lib/links';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();
  const links = await listLinks();

  return [
    {
      url: baseUrl,
      lastModified: new Date()
    },
    ...links.flatMap((link) => [
      {
        url: `${baseUrl}/r/${link.code}`,
        lastModified: link.lastClickAt ? new Date(link.lastClickAt) : new Date(link.createdAt)
      },
      {
        url: `${baseUrl}/s/${link.code}`,
        lastModified: link.lastClickAt ? new Date(link.lastClickAt) : new Date(link.createdAt)
      }
    ])
  ];
}
