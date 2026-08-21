import type { MetadataRoute } from 'next';
import { brand } from '@/config/brand';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = `https://${brand.domain}`;
  const now = new Date();

  const staticRoutes = [
    { path: '', priority: 1 },
    { path: '/empezar', priority: 0.6 },
    { path: '/legal/aviso-legal', priority: 0.1 },
    { path: '/legal/privacidad', priority: 0.1 },
    { path: '/legal/cookies', priority: 0.1 },
    { path: '/legal/terminos', priority: 0.1 },
  ];

  return staticRoutes.map(({ path, priority }) => ({
    url: `${base}${path}`,
    lastModified: now,
    priority,
  }));
}
