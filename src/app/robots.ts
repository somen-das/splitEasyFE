import type { MetadataRoute } from 'next';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(
  /\/+$/,
  ''
);

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: [
        '/',
        '/calculators',
        '/templates',
        '/guides',
        '/how-it-works',
        '/faq',
        '/about',
        '/contact',
        '/privacy-policy',
        '/terms',
        '/login',
      ],
      disallow: ['/dashboard', '/group/', '/join/', '/calculators/365-day-savings-challenge'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
