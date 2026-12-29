import type { MetadataRoute } from 'next';
import { GUIDE_ARTICLES } from '@/data/guides';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(
  /\/+$/,
  ''
);

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: { path: string; priority: number; changeFrequency: 'weekly' | 'monthly' }[] = [
    { path: '/', priority: 1.0, changeFrequency: 'weekly' },
    { path: '/calculators', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/calculators/trip-budget-splitter', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/calculators/roommate-rent-splitter', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/calculators/restaurant-bill-splitter', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/calculators/365-day-savings-challenge', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/templates', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/guides', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/how-it-works', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/faq', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/about', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/contact', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/privacy-policy', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/terms', priority: 0.6, changeFrequency: 'monthly' },
  ];

  const guideEntries: MetadataRoute.Sitemap = GUIDE_ARTICLES.map((article) => ({
    url: `${SITE_URL}/guides/${article.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...guideEntries,
  ];
}
